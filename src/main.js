import { PersonManager } from "./modules/PersonManager.class.js";
import { AgendaManager } from "./modules/AgendaManager.class.js";

addEventListener("load", () => {
	localStorage.clear();

	let person = null;

	const personManager = new PersonManager();
	const addPersonBtn = document.getElementById("addPerson");
	addPersonBtn.addEventListener("click", () => {
		personManager.add("");
	});

	const onlyPresentBtn = document.getElementById("onlyPresent");
	onlyPresentBtn.addEventListener("click", () => {
		personManager.onlyPresent = onlyPresentBtn.checked;
		personManager.filterByGroup();
	});


	if(localStorage.getItem("persons")) {
		personManager.load();
	}else {
	
		const list = {
		}

		let nameList = new Map();

		for(const name in list) {
			const cachePerson = list[name];
			const person = personManager.add(name, cachePerson["groups"][0]);
			if(cachePerson["state"] === "Ent") {
				person.present = true;
			}else {
				person.present = false;
			}
			person.save();
			nameList.set(name, person);
		}

		/*for(const groupName in list) {
			for(const personName of list[groupName]) {
				if(!nameList.has(personName)) {
					const person = personManager.add(personName, groupName);
					person.save();
					nameList.set(personName, person);
				}
			}
		}*/

		person = personManager.add("Präsidium", "Gäste");
		person.save();
		personManager.store();
	}

	if(!person) {
		person = personManager.get("Präsidium");
	}


	const agendaManager = new AgendaManager();
	const addAgendaItemBtn = document.getElementById("addAgendaItem");
	addAgendaItemBtn.addEventListener("click", () => {
		agendaManager.add("", person);
	});

	if(localStorage.getItem("agenda")) {
		agendaManager.load();
	}else {
		const tops = [
		];

		for(const top of tops) {
			const agendaItem = agendaManager.add(top, person);
			agendaItem.save();
		}
		agendaManager.store();
	}
});
