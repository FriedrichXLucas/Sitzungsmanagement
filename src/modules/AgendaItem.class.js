export class AgendaItem {
	constructor(title, id, responsible, dragCallback, dropCallback, startCallback, nextCallback) {
		this.id = id;
		this.title = title;
		this.responsible = responsible;
		this.dragCallback = dragCallback;
		this.dropCallback = dropCallback;
		this.startCallback = startCallback;
		this.nextCallback = nextCallback;
		this.start = 0;
		this.end = 0;
		this.isEditing = false;
		this.nameContainer = null;
		this.createElement();
	}

	createElement() {
		const tableElement = `
      <td class="kern-table__cell">${this.id}</td>
      <th scope="row" class="kern-table__header input" style="max-width: 250px;">${this.title}</th>
      <td class="kern-table__cell">${this.responsible.name}</td>
      <td class="kern-table__cell start">${this.getDateString(this.start)}</td>
      <td class="kern-table__cell end">${this.getDateString(this.end)}</td>
      <td class="kern-table__cell">
        <!--<button class="kern-btn kern-btn--tertiary">
          <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">more_vert</span>
          <span class="kern-label kern-sr-only">Mehr Optionen</span>
        </button>-->
        <button class="kern-btn kern-btn--tertiary startBtn">
          <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">start</span>
          <span class="kern-label kern-sr-only">Beginn</span>
        </button>
        <button class="kern-btn kern-btn--tertiary nextBtn">
          <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">arrow_downward</span>
          <span class="kern-label kern-sr-only">Weiter</span>
        </button>
      </td>
    `;
		this.element = document.createElement("tr");
		this.element.classList.add("kern-table__row");
		this.element.innerHTML = tableElement;

		this.nameContainer = this.element.querySelector(".input");
		this.nameContainer.addEventListener("dblclick", (e) => {
			this.edit();
		});

		this.startBtn = this.element.querySelector(".startBtn");
		this.startBtn.addEventListener("click", () => {
			this.startItem();
			this.startCallback(this);
		});
		this.nextBtn = this.element.querySelector(".nextBtn");
		this.nextBtn.addEventListener("click", () => {
			this.endItem();
			this.nextCallback(this);
		});
	}

	startItem() {
		console.log("start", this.title)
		if(this.start === 0) {
			this.start = new Date();
			this.element.querySelector(".start").innerText = this.getDateString(this.start);
		}
	}

	endItem() {
		if(this.end === 0) {
			this.end = new Date();
			this.element.querySelector(".end").innerText = this.getDateString(this.end);
		}
	}

	getDateString(time) {
		const date = new Date(time);
		return date.toLocaleTimeString(navigator.language, {
			hour: "2-digit",
			minute: "2-digit"
		});
	}

	enableOrderChange() {
		this.element.setAttribute("draggable", "true");

		this.element.addEventListener("dragstart", (_e) => {
			this.dragCallback(this);
		});

		this.element.addEventListener("dragenter", (e) => {
			e.preventDefault();
		});
		this.element.addEventListener("dragover", (e) => {
			e.preventDefault();
		});
		this.element.addEventListener("drop", (e) => {
			const setBefore = this.element.clientHeight / 2 > e.offsetY;
			this.dropCallback(this, setBefore);
		});
	}

	disableOrderChange() {
		this.element.removeAttribute("draggable");
	}

	edit() {
		if (this.isEditing) {
			return;
		}
		this.isEditing = true;
		this.nameContainer.innerHTML = `
      <div class="kern-form-input">
        <input class="kern-form-input__input" name="text" type="text" value="${this.title}" placeholder="Titel">
      </div>
    `;
		this.input = this.nameContainer.querySelector("input");
		this.input.addEventListener("keydown", (e) => {
			if (e.key === "Enter") {
				this.save();
			}
		});
		this.input.focus();
	}

	save() {
		this.isEditing = false;
		this.title = this.input.value;
		this.nameContainer.innerText = this.title;
	}

	toJSON() {
		return {
			id: this.id,
			title: this.title,
			responsible: this.responsible.id,
			start: this.start,
			end: this.end,
		}
	}

	fromJSON(json) {
		this.id = json.id;
		this.title = json.title,
		this.responsible = json.responsible;
		this.start = json.start;
		this.end = json.end;
	}
}
