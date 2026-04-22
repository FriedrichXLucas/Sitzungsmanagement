export class Person {
	constructor(name, id, group, signalCallback, speechCallback) {
		this.name = name;
		this.id = id;
		this.group = group;
		this.comes = 0;
		this.goes = 0;
		this.timer = 0;
		this.timerSecs = 0;
		this.isEditing = false;
		this.present = false;
		this.signal = false;
		this.active = false;
		this.speech = false;
		this.timerInterval = null;
		this.speeches = new Map();
		this.signalCallback = signalCallback;
		this.speechCallback = speechCallback;
		this.createElement();
	}

	createElement() {
		const tableElement = `
      <td class="kern-table__cell">${this.id}</td>
      <th scope="row" class="kern-table__header input">
        ${this.name}
      </th>
      <!--
        <td class="kern-table__cell">18:30</td>
        <td class="kern-table__cell">20:30</td>
      -->
      <td class="kern-table__cell timer">${this.getTimerString()}</td>
      <td class="kern-table__cell speechCount">${this.speeches.size}</td>
      <td class="kern-table__cell">
      <button class="kern-btn kern-btn--tertiary checkPresent">
        <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">person_check</span>
        <span class="kern-label kern-sr-only">Anwesend</span>
      </button>
      <button class="kern-btn kern-btn--tertiary minusSpeech">
        <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">exposure_neg_1</span>
        <span class="kern-label kern-sr-only">Mehr Optionen</span>
      </button>
        <!--
				<button class="kern-btn kern-btn--tertiary">
        <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">more_vert</span>
        <span class="kern-label kern-sr-only">Mehr Optionen</span>
      </button>
				<button class="kern-btn kern-btn--tertiary">
                              <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">person_edit</span>
                              <span class="kern-label kern-sr-only">Editieren</span>
                            </button>
                            <button class="kern-btn kern-btn--tertiary">
                              <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">person_alert</span>
                              <span class="kern-label kern-sr-only">Fehlt unentschuldigt</span>
                            </button>
                            <button class="kern-btn kern-btn--tertiary">
                              <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">login</span>
                              <span class="kern-label kern-sr-only">Kommt später</span>
                            </button>
                            <button class="kern-btn kern-btn--tertiary">
                              <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">logout</span>
                              <span class="kern-label kern-sr-only">Geht später</span>
                            </button>-->
        <button class="kern-btn kern-btn--tertiary checkSignal">
          <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">person_raised_hand</span>
          <span class="kern-label kern-sr-only">Meldung</span>
        </button>
        <button class="kern-btn kern-btn--tertiary checkSpeech">
          <span class="kern-mat-icon material-symbols-outlined" aria-hidden="true">mic</span>
          <span class="kern-label kern-sr-only">Beginnt zu sprechen</span>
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

		this.checkPresent = this.element.querySelector(".checkPresent");
		this.checkPresent.addEventListener("click", (_e) => {
			this.changePresent();
		});

		this.minusSpeech = this.element.querySelector(".minusSpeech");
		this.minusSpeech.addEventListener("click", (_e) => {
			this.speeches.delete(this.speeches.entries().next().value[0])
			this.speechCountElement.innerText = this.speeches.size;
		});
		

		this.checkSignal = this.element.querySelector(".checkSignal");
		this.checkSignal.addEventListener("click", (_e) => {
			if (!this.speech) {
				if (this.signal) {
					this.disableSignal();
				} else {
					this.enableSignal();
				}
			}
		});

		this.checkSpeech = this.element.querySelector(".checkSpeech");
		this.checkSpeech.addEventListener("click", (_e) => {
			if (this.speech) {
				this.disableSpeech();
			} else {
				this.enableSpeech();
			}
			if (this.signal) {
				this.disableSignal();
			}
		});

		this.timerElement = this.element.querySelector(".timer");
		this.speechCountElement = this.element.querySelector(".speechCount");
	}

	changePresent() {
		if (this.present) {
			this.present = false;
			this.checkPresent.classList.remove("green");
		} else {
			this.present = true;
			this.checkPresent.classList.add("green");
		}
	}

	enableSignal() {
		this.signal = true;
		this.checkSignal.classList.add("green");
		this.signalCallback(this);
	}

	enableActive() {
		this.active = true;
		this.element.classList.add("active");
	}

	disableSignal() {
		this.signal = false;
		this.checkSignal.classList.remove("green");
		this.signalCallback(this);
	}

	disableActive() {
		this.active = false;
		this.element.classList.remove("active");
	}

	enableSpeech() {
		if (!this.speech) {
			this.speech = true;
			this.checkSpeech.classList.add("green");
			this.element.classList.add("speech");
			this.speechCallback(this);
			this.startTimer();
		}
	}

	disableSpeech() {
		if (this.speech) {
			this.speech = false;
			this.checkSpeech.classList.remove("green");
			this.element.classList.remove("speech");
			this.stopTimer();
			this.speeches.set(this.timer, {
				start: this.timer,
				end: Date.now()
			});
			this.speechCountElement.innerText = this.speeches.size;
		}
	}

	startTimer() {
		this.timer = Date.now();
		this.timerInterval = setInterval(() => {
			this.timerSecs = (Date.now() - this.timer) / 1000;
			this.timerElement.innerText = this.getTimerString();
		}, 1000);
	}

	stopTimer() {
		clearInterval(this.timerInterval);
		this.timerSecs = (Date.now() - this.timer) / 1000;
		this.timerElement.innerText = "00:00";
	}

	getTimerString() {
		const m = Math.floor((this.timerSecs % 3600) / 60)
			.toString()
			.padStart(2, "0");
		const s = Math.floor(this.timerSecs % 60)
			.toString()
			.padStart(2, "0");

		return m + ":" + s;
	}

	edit() {
		if (this.isEditing) {
			return;
		}
		this.isEditing = true;
		this.nameContainer.innerHTML = `
      <div class="kern-form-input">
        <input class="kern-form-input__input" name="text" type="text" value="${this.name}" placeholder="Vorname Nachname">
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
		this.name = this.input.value;
		this.nameContainer.innerText = this.name;
	}

	toJSON() {
		return {
			id: this.id,
			name: this.name,
			group: this.group.name,
			comes: this.comes,
			goes: this.goes,
			timer: this.timer,
			timerSecs: this.timerSecs,
			isEditing: this.isEditing,
			present: this.present,
			active: this.active,
			speech: this.speech
		}
	}

	fromJSON(json) {
		this.id = json.id;
		this.name = json.name;
		this.group = json.group;
		this.comes = json.comes;
		this.goes = json.goes;
		this.timer = json.goes;
		this.timerSecs = json.timerSecs;
		this.isEditing = json.isEditing;
		this.present = json.present;
		this.active = json.active;
		this.speech = json.speech;
	}
}
