import { Group } from "./Group.class.js";
import { Person } from "./Person.class.js";

export class PersonManager {
	constructor() {
		this.element = document.getElementById("persons");
		this.filtersElement = document.getElementById("filters");
		this.persons = new Map();
		this.activePerson = null;
		this.activePersons = new Map();
		this.groups = new Map();
		this.filteredGroup = null;
		this.speaker = null;
		this.count = 0;
		this.onlyPresent = false;
	}

	addGroup(name, color) {
		const group = new Group(name, color, this.filterByGroup.bind(this));
		this.groups.set(name, group);
		this.filtersElement.append(group.element);
	}

	add(name, group = "Gäste") {
		this.count++;
		const person = new Person(
			name,
			this.count,
			this.groups.get(group),
			this.signalCallback.bind(this),
			this.speechCallback.bind(this)
		);
		this.persons.set(this.count, person);
		this.element.append(person.element);
		person.edit();
		return person;
	}

	get(name) {
		for(const person of this.persons) {
			if(person[1].name === name) {
				return person[1];
			}
		}
		return null;
	}

	remove(id) {
		if (this.persons.has(id)) {
			const personElement = this.persons.get(id).element;
			personElement.parentElement.remove(personElement);
			this.persons.remove(id);
		}
	}

	filterByGroup(group = null) {
		if (group && group.active) {
			if (this.filteredGroup !== null && this.filterByGroup !== group) {
				this.filteredGroup.disableFilter();
			}
			this.filteredGroup = group;
		} else {
			if (this.filteredGroup === group) {
				this.filteredGroup = null;
			}
		}

		let filtered = [...this.persons.entries()];
		if (this.filteredGroup !== null) {
			filtered = [...this.persons.entries()].filter((element) => {
				const person = element[1];
				if (this.onlyPresent !== person.present) {
					return false;
				}
				return person.group.name === this.filteredGroup.name;
			});
		} else if (this.onlyPresent) {
			filtered = [...this.persons.entries()].filter((element) => {
				const person = element[1];
				return this.onlyPresent === person.present;
			});
		}
		this.element.innerHTML = "";
		for (const element of filtered) {
			this.element.append(element[1].element);
		}
	}

	signalCallback(person) {
		if (!person.signal) {
			this.activePersons.delete(person.id);
			if (this.activePerson === person) {
				this.activePerson.disableActive();
				this.activePerson = null;
			}
		} else {
			this.activePersons.set(person.id, person.speeches.size);
		}
		const sorted = [...this.activePersons.entries()].sort((a, b) => a[1] - b[1]);

		if (sorted.length === 0) {
			return;
		}
		const next = this.persons.get(sorted[0][0]);

		if (this.activePerson) {
			if (this.activePerson === next) {
				return;
			}
			this.activePerson.disableActive();
		}
		this.activePerson = next;
		next.enableActive();
	}

	speechCallback(person) {
		if (this.speaker === person) {
			return;
		}
		if (this.speaker) {
			this.speaker.disableSpeech();
		}
		this.speaker = person;
	}

	toJSON() {
		const json = {};
		for(const person of this.persons) {
			json[person[1].id] = person[1].toJSON();
		}
		return json;
	}

	fromJSON(json) {
		console.log(json);
		for(const id in json) {
			const personData = json[id];
			console.log(personData);
			const person = this.add(personData.name, personData.group);
			person.save();
		}
	}

	store() {
		localStorage.setItem(
			"persons",
			JSON.stringify(this.toJSON())
		);
	}

	load() {
		this.fromJSON(JSON.parse(localStorage.getItem("persons")));
	}
}
