"use strict";

class NoticeControl extends HTMLElement {

    static TagName = "notice-control";

    /** @type {Notice} */
    #Notice = null;

    #OriginalTitle = null;
    #Title = null;
    #OriginalDescription = null;
    #Description = null;
    #OriginalDate = null;
    #OriginalDateDisplay = null;
    #DateDisplay = null;
    #Body = null;
    #OpenButton = null;
    #KeepButton = null;
    #DismissButton = null;
    #StackButton = null;
    #BadgeBar = null;
    #ChecklistBox = null;

    #CommandCallback = null;

    /**
     * @param {Notice} notice Notice associated with this control.
     * @param {function(cmd: Command): void} commandCallback The callback to call when a command is to be executed.
     */
    constructor(notice, commandCallback) {
        super();

        this.#CommandCallback = commandCallback;

        this.id = NoticeControl.GenerateElementId(notice.Id);

        this.append(
            this.CreateBadgeBar(),
            this.CreateTitle(),
            this.CreateOriginalTitle(),
            this.CreateDescription(),
            this.CreateOriginalDescription(),
            this.CreateBody(),
            this.CreateChecklistBox(),
            this.CreateDate(),
            this.CreateOriginalDate(),
            this.CreateButtonBar(),
        );

        this.Update(notice);
    }

    get NoticeId() {
        return this.#Notice.Id;
    }

    get IsRead() {
        return this.#Notice.IsRead;
    }

    CreateTitle() {
        return this.#Title = HTML.Create({
            tag: "notice-title",
        });
    }

    CreateOriginalTitle() {
        return this.#OriginalTitle = HTML.Create({
            tag: "notice-original-title",
        });
    }

    CreateDescription() {
        return this.#Description = HTML.Create({
            tag: "notice-description",
        });
    }

    CreateOriginalDescription() {
        return this.#OriginalDescription = HTML.Create({
            tag: "notice-original-description",
        });
    }

    CreateDate() {
        return HTML.Create({
            tag: "notice-date",
            children: [
                this.#DateDisplay = HTML.Create({
                    tag: "notice-display-date"
                })
            ],
        });
    }

    CreateOriginalDate() {
        return this.#OriginalDate = HTML.Create({
            tag: "notice-original-date",
            children: [
                this.#OriginalDateDisplay = HTML.Create({
                    tag: "notice-original-display-date",
                })
            ],
        });
    }

    CreateBody() {
        return this.#Body = HTML.Create({
            tag: "notice-body",
        });
    }

    CreateChecklistBox() {
        return this.#ChecklistBox = HTML.Create({
            tag: "checklist-box",
        });
    }

    CreateStackButton() {
        return this.#StackButton = HTML.Create({
            tag: "notice-button",
            properties: {
                innerText: "Stack",
            },
            events: {
                click: event => {
                    if (this.#CommandCallback != null) {
                        this.#CommandCallback(new Command({
                            id: this.#Notice.StackId === this.#Notice.Id ? BuiltInCommandIds.UnStack : BuiltInCommandIds.Stack,
                            args: {Notice: this.#Notice},
                        }));
                    }
                },
            }
        });
    }

    CreateOpenButton() {
        return this.#OpenButton = HTML.Create({
            tag: "notice-button",
            properties: {
                innerText: "Open",
            },
            events: {
                click: event => {
                    if (this.#CommandCallback != null) {
                        this.#CommandCallback(new Command({
                            id: BuiltInCommandIds.Open,
                            args: {Notice: this.#Notice},
                        }));
                    }
                },
            }
        });
    }

    CreateKeepButton() {
        return this.#KeepButton = HTML.Create({
            tag: "notice-button",
            properties: {
                innerText: "Mark Read",
            },
            events: {
                click: event => {
                    if (this.#CommandCallback != null) {
                        this.#CommandCallback(new Command({
                            id: BuiltInCommandIds.Keep,
                            args: {Notice: this.#Notice},
                        }));
                    }
                },
            }
        });
    }

    CreateDismissButton() {
        return this.#DismissButton = HTML.Create({
            tag: "notice-button",
            properties: {
                innerText: "Dismiss",
            },
            events: {
                click: event => {
                    if (this.#CommandCallback != null) {

                        event.target.innerText = "Dismissing...";

                        this.#CommandCallback(new Command({
                            id: BuiltInCommandIds.Dismiss,
                            args: {Notice: this.#Notice},
                        }));
                    }
                },
            }
        });
    }

    /**
     * @param {Notice} notice
    */
    Update(notice) {

        this.#Notice = notice;

        // Update values
        this.#Title.innerText = `${notice.Title.Value} - ${notice.GroupId}`;
        this.#Description.innerText = notice.Description.Value;
        this.#DateDisplay.innerText = Dates.FormatRelativeTime(notice.Generated.Value);

        this.#DateDisplay.setAttribute("title", App.FormatDateFull(notice.Generated.Value));

        this.#OriginalTitle.innerText = notice.Title.OriginalValue;
        this.#OriginalDescription.innerText = notice.Description.OriginalValue;

        if (notice.Generated.OriginalValue.length > 0) {
            this.#OriginalDateDisplay.innerText = Dates.FormatRelativeTime(notice.Generated.OriginalValue);

            this.#OriginalDateDisplay.setAttribute("title", App.FormatDateFull(notice.Generated.OriginalValue));
        } else {
            this.#OriginalDateDisplay.removeAttribute("title");
        }

        // Update/create field entries
        const fieldElementIndex = new Map(HTML.HtmlCollectionToArray(this.#Body.getElementsByTagName(FieldControl.TagName)).map(fc => [fc.id, fc]));

        for (/** @type {Field} */ const field of notice.Fields) {

            /** @type {FieldControl} */
            const fieldElement = fieldElementIndex.get(FieldControl.GenerateElementId(field.Name));

            if (fieldElement !== undefined) {
                fieldElement.Update(field);
            } else {
                this.#Body.append(new FieldControl(field));
            }
        }

        // Remove fields
        const fieldIndex = new Map(notice.Fields.map(f => [f.Name, f]));

        for (/** @type {FieldControl} */ const fieldControl of HTML.HtmlCollectionToArray(this.#Body.getElementsByTagName(FieldControl.TagName))) {

            if (!fieldIndex.get(fieldControl.FieldName)) {
                this.#Body.removeChild(fieldControl);
            }
        }

        // Update/create badge entries
        const badgeElementIndex = new Map(HTML.HtmlCollectionToArray(this.#BadgeBar.getElementsByTagName(BadgeControl.TagName)).map(bc => [bc.id, bc]));

        for (/** @type {Badge} */ const badge of notice.Badges) {

            /** @type {BadgeControl} */
            const badgeElement = badgeElementIndex.get(BadgeControl.GenerateElementId(badge.Id));

            if (badgeElement !== undefined) {
                badgeElement.Update(badge);
            } else {
                this.#BadgeBar.append(new BadgeControl(badge));
            }
        }

        // Remove badges
        const badgeIndex = new Map(notice.Badges.map(b => [b.Id, b]));

        for (/** @type {BadgeControl} */ const badgeControl of HTML.HtmlCollectionToArray(this.#BadgeBar.getElementsByTagName(BadgeControl.TagName))) {

            if (!badgeIndex.get(badgeControl.BadgeId)) {
                this.#BadgeBar.removeChild(badgeControl);
            }
        }

        // Update/create checklist item entries
        const checklistItemElementIndex = new Map(HTML.HtmlCollectionToArray(this.#ChecklistBox.getElementsByTagName(ChecklistItemControl.TagName)).map(cc => [cc.id, cc]));

        for (/** @type {ChecklistItem} */ const checklistItem of notice.ChecklistItems) {

            /** @type {ChecklistItemControl} */
            const checkElement = checklistItemElementIndex.get(ChecklistItemControl.GenerateElementId(checklistItem.Name));

            if (checkElement !== undefined) {
                checkElement.Update(checklistItem);
            } else {
                this.#ChecklistBox.append(new ChecklistItemControl(checklistItem));
            }
        }

        // Update text of Keep button
        this.#KeepButton.innerText = notice.IsRead ? "Mark Unread" : "Mark Read";

        // Update text of Stack button
        this.#StackButton.innerText = notice.StackId === notice.Id ? "Un-stack" : "Stack";

        // Hide/Show Open button
        HTML.SetStyle(this.#OpenButton, {display: notice.LinkUrl.Value.length > 0 ? "" : "none"});

        // Hide/Show Fields (Body)
        HTML.SetStyle(this.#Body, {display: notice.Fields.length > 0 ? "" : "none"});

        // Hide/Show BadgeBar
        HTML.SetStyle(this.#BadgeBar, {display: notice.Badges.length > 0 ? "" : "none"});

        // Evaluate Changes
        if (notice.Title?.IsModified) {
            HTML.SetStyle(this.#OriginalTitle, {display: ""});
        } else {
            HTML.SetStyle(this.#OriginalTitle, {display: "none"});
        }

        if (notice.Generated.IsModified) {
            HTML.SetStyle(this.#OriginalDate, {display: ""});
        } else {
            HTML.SetStyle(this.#OriginalDate, {display: "none"});
        }

        if (notice.Description.Value.length > 0) {
            HTML.SetStyle(this.#Description, {display: ""});
        } else {
            HTML.SetStyle(this.#Description, {display: "none"});
        }

        if (notice.Description.IsModified && notice.Description.OriginalValue.length > 0) {
            HTML.SetStyle(this.#OriginalDescription, {display: ""});
        } else {
            HTML.SetStyle(this.#OriginalDescription, {display: "none"});
        }

        let classList = [];

        if (notice.IsRead) {
            classList.push("read");
        }

        if (notice.StackId === notice.Id) {
            classList.push("card-stack");
        } else if (notice.StackId.length > 0) {
            classList.push("card-hidden");
        }

        if (classList.length > 0) {
            this.setAttribute("class", classList.join(" "));
        } else {
            this.removeAttribute("class");
        }
    }

    static GenerateElementId(noticeId) {
        return `NoticeControl-${noticeId}`;
    }

    CreateBadgeBar() {
        return this.#BadgeBar = HTML.Create({
            tag: "notice-badge-bar",
        })
    }

    CreateButtonBar() {
        return HTML.Create({
            tag: "notice-button-bar",
            children: [
                HTML.Create({
                    tag: "notice-button-display-box",
                    children: [
                        this.CreateOpenButton(),
                        this.CreateStackButton(),
                        this.CreateKeepButton(),
                        this.CreateDismissButton(),
                    ]
                }),
                HTML.Create({
                    tag: "notice-button-display-box-more",
                    properties: {
                        innerText: " ... ",
                    },
                })
            ]
        });
    }
}

window.customElements.define(NoticeControl.TagName, NoticeControl);