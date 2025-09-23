"use strict";

class ChecklistItemControl extends HTMLElement {

    static TagName = "checklist-item-control";

    /** @type {HTMLElement} */ ItemImage = null;
    /** @type {HTMLElement} */ ImgElement = null;
    /** @type {HTMLElement} */ ItemName = null;

    /** @param {ChecklistItem} checklistItem */
    constructor(checklistItem) {
        super();

        this.id = ChecklistItemControl.GenerateElementId(checklistItem.Name);

        this.append(
            this.ItemImage = HTML.Create({
                tag: "item-image",
                children: [
                    this.ImgElement = HTML.Create({
                        tag: "img",
                    })
                ]
            }),
            this.ItemName = HTML.Create({
                tag: "item-name",
            }),
        );

        this.Update(checklistItem);
    }

    /** @param {ChecklistItem} checklistItem */
    Update(checklistItem) {

        this.ItemName.innerText = checklistItem.Name;

        this.ImgElement.setAttribute("src", checklistItem.Checked ? Resources.Icons.CheckboxChecked : Resources.Icons.CheckboxUnchecked);
    }

    static GenerateElementId(checklistItemName) {
        return `ChecklistItem-${checklistItemName}`;
    }
}

window.customElements.define(ChecklistItemControl.TagName, ChecklistItemControl);