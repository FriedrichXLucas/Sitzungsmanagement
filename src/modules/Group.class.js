export class Group {
	constructor(name, color, filterCallback) {
		this.name = name;
		this.color = color;
		this.active = false;
		this.filterCallback = filterCallback;
		this.createElement();
	}

	createElement() {
		const badgeElement = `<span class="kern-label kern-label--small">${this.name}</span>`;
		this.element = document.createElement("span");
		this.element.classList.add("kern-badge", "kern-badge--info", "filter");
		this.element.innerHTML = badgeElement;

		this.element.addEventListener("click", () => {
			if (this.active) {
				this.disableFilter();
			} else {
				this.enableFilter();
			}
			this.filterCallback(this);
		});
	}

	enableFilter() {
		this.active = true;
		this.element.classList.add("kern-badge--success");
	}

	disableFilter() {
		this.active = false;
		this.element.classList.remove("kern-badge--success");
	}

	toJSON() {
		return {
			name: this.name,
			color: this.color,
			active: this.active
		}
	}

	fromJSON(json) {
		this.name = json.name;
		this.color = json.color;
		this.active = json.active;
	}
}
