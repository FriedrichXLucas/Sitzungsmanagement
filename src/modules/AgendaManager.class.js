import { AgendaItem } from "./AgendaItem.class.js";

export class AgendaManager {
	constructor() {
		this.element = document.getElementById("agenda");
		this.items = new Map();
		this.activeAgendaItem = null;
		this.count = 0;

		this.start = 0;
		this.pauses = [];
		this.end = 0;
		this.status = "";
		this.statusElement = document.getElementById("status");
		this.statusElement.addEventListener("click", () => {
			this.updateStatus();
		});

		this.statusEndElement = document.getElementById("statusEnd");
		this.statusEndElement.style.display = "none";
		this.statusEndElement.addEventListener("click", () => {
			this.end = Date.now();
			this.status = "END";
			this.statusElement.querySelector(".kern-mat-icon-lbl").innerText = "autoplay";
			this.statusElement.querySelector(".kern-label").innerText = "Sitzung weiterführen";
			this.statusEndElement.style.display = "none";
		});

		this.changeOrder = false;
		this.dragItem = null;
		this.changeOrderElement = document.getElementById("dragger");
		this.changeOrderElement.addEventListener("click", () => {
			this.updateChangeOrder();
		});
	}

	updateStatus() {
		if (this.start === 0) {
			this.status = "RUN";
			this.start = Date.now();
			this.statusElement.querySelector(".kern-mat-icon-lbl").innerText = "pause_circle";
			this.statusElement.querySelector(".kern-label").innerText = "Sitzung pausieren";
			this.statusElement.setAttribute("active", "");
			this.statusEndElement.style.display = "";
		} else {
			if (this.status === "RUN") {
				this.status = "PAUSE";
				this.pauses.push([Date.now()]);
				this.statusElement.querySelector(".kern-mat-icon-lbl").innerText = "play_circle";
				this.statusElement.querySelector(".kern-label").innerText = "Sitzung fortfahren";
				this.statusEndElement.style.display = "none";
			} else if (this.status === "PAUSE") {
				this.status = "RUN";
				this.pauses[this.pauses.length - 1].push(Date.now());
				this.statusElement.querySelector(".kern-mat-icon-lbl").innerText = "pause_circle";
				this.statusElement.querySelector(".kern-label").innerText = "Sitzung pausieren";
				this.statusEndElement.style.display = "";
			} else if (this.status === "END") {
				this.status = "RUN";
				this.end = 0;
				this.statusElement.querySelector(".kern-mat-icon-lbl").innerText = "pause_circle";
				this.statusElement.querySelector(".kern-label").innerText = "Sitzung pausieren";
				this.statusEndElement.style.display = "";
			}
		}
	}

	updateChangeOrder() {
		if (this.changeOrder) {
			for (const [_key, item] of this.items) {
				item.disableOrderChange();
			}
			this.changeOrder = false;
			this.changeOrderElement.removeAttribute("active");
			this.changeOrderElement.querySelector(".kern-mat-icon-lbl").innerText = "drag_indicator";
		} else {
			for (const [_key, item] of this.items) {
				item.enableOrderChange();
			}
			this.changeOrder = true;
			this.changeOrderElement.setAttribute("active", "");
			this.changeOrderElement.querySelector(".kern-mat-icon-lbl").innerText = "drag_pan";
		}
	}

	add(name, responsible) {
		this.count++;
		const item = new AgendaItem(
			name,
			this.count,
			responsible,
			this.dragCallback.bind(this),
			this.dropCallback.bind(this),
			this.startCallback.bind(this),
			this.nextCallback.bind(this)
		);
		this.items.set(this.count, item);
		this.element.append(item.element);
		item.edit();
		return item;
	}

	remove(id) {
		if (this.items.has(id)) {
			const itemElement = this.items.get(id).element;
			itemElement.parentElement.remove(itemElement);
			this.items.remove(id);
		}
	}

	display() {
		this.element.innerHTML = "";
		for (const [_key, item] of this.items) {
			item.createElement();
			this.element.append(item.element);
		}
		this.changeOrder = !this.changeOrder;
		this.updateChangeOrder();
	}

	dragCallback(item) {
		this.dragItem = item;
	}

	dropCallback(dropItem, setBefore) {
		if (dropItem === this.dragItem) {
			return;
		}

		let cacheItems = [...this.items.entries()].filter((item) => {
			return item[1] !== this.dragItem;
		});

		const newItemsList = new Map();
		let newId = 0;
		for (let i = 0; i < cacheItems.length; i++) {
			newId++;
			const cacheItem = cacheItems[i][1];

			if (cacheItem === dropItem && setBefore) {
				this.dragItem.id = newId;
				newItemsList.set(this.dragItem.id, this.dragItem);
				newId = newId + 1;
			}

			cacheItem.id = newId;
			newItemsList.set(cacheItem.id, cacheItem);

			if (cacheItem === dropItem && !setBefore) {
				newId = newId + 1;
				this.dragItem.id = newId;
				newItemsList.set(this.dragItem.id, this.dragItem);
			}
		}
		this.items = newItemsList;
		this.display();
	}

	startCallback(item) {
		console.log("START")
		if (this.activeAgendaItem) {
			this.activeAgendaItem.element.removeAttribute("active");
		}
		this.activeAgendaItem = item;
		this.activeAgendaItem.element.setAttribute("active", "");
	}

	nextCallback(item) {
		if (this.activeAgendaItem) {
			this.activeAgendaItem.element.removeAttribute("active");
		}
		let nextId = item.id + 1;
		if (!this.items.has(nextId)) {
			nextId = 1;
		}
		if (!this.items.has(nextId)) {
			nextId = item.id;
		}

		this.activeAgendaItem = this.items.get(nextId);
		this.activeAgendaItem.startItem();
		this.activeAgendaItem.element.setAttribute("active", "");
	}

	toJSON() {
		const json = {};
		for (const [key, item] of this.items) {
			json[key] = item.toJSON();
		}
		return json;
	}

	fromJSON(json) {
		for(const key in json) {
			console.log("--------------")
			console.log(json[key].responsible);
			const item = new AgendaItem(
				json[key].id,
				json[key].title,
				json[key].responsible,
				this.dragCallback.bind(this),
				this.dropCallback.bind(this),
				this.startCallback.bind(this),
				this.nextCallback.bind(this)
			);
			item.fromJSON(json[key]);
			this.items.set(key, item);
			this.element.append(item.element);
		}
	}

	store() {
		localStorage.setItem(
			"agenda",
			JSON.stringify(this.toJSON())
		);
	}

	load() {
		this.fromJSON(JSON.parse(localStorage.getItem("agenda")));
	}
}
