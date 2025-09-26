"use strict";

class App {

    #UpdateIntervalMs = 3000;
    #NoticeListOutputIntervalMs = 15000;

    /** @type { HTMLElement } */
    #ContentBox = null;

    /** @type { HTMLElement } */
    #HorizontalMenu = null;

    /** @type { FileSystemMessagePump } */
    #FileSystemMessagePump = null;

    /** @type { ChecklistItemRef } */
    #UnprocessedChecklistItemRefs = {};

    #NoticeListFilename = "NoticeList.json";

    /** @type {RegExp} */
    #FileSystemFileFilterRegEx = /^(?!NoticeList\.json$).*\.json$/i;

    /** @type { HTMLLinkElement } */
    #ShortcutIcon = null;

    /** @type { BadgeImage } */
    #IconBadge = null;

    constructor() {

        document.body.append(
            this.#ContentBox = HTML.Create({
                tag: "content-box"
            }),
            this.#FileSystemMessagePump = this.#CreateFileSystemMessagePump(),
            this.#HorizontalMenu = this.#CreateHorizontalMenu(),
            this.#IconBadge = new BadgeImage("", 16, "white", "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif")
        );

        setInterval(() => this.#GetNoticeList(), this.#UpdateIntervalMs);

        setInterval(() => this.#ProcessQueuedMessages(), this.#UpdateIntervalMs);

        setInterval(async () => {

            if (this.#FileSystemMessagePump.DirectorySelected) {

                await this.#FileSystemMessagePump.WriteFile(`${this.#NoticeListFilename}`, DataService.NoticeList.ConvertToObj());
            }
        }, this.#NoticeListOutputIntervalMs);

        this.#GetNoticeList();

        this.#ShortcutIcon = document.getElementById("ShortcutIcon");

        this.#IconBadge.Image = Resources.Icons.App;

        HTML.SetStyle(this.#IconBadge, {display: "none"});
    }

    #FileSystemMessageReceived(filename, message) {

        if (ChecklistItemRef.CanConvert(message)) {

            /** @type {ChecklistItemRef} */
            const checklistItemRef = ChecklistItemRef.ConvertFromObj(message);

            const key = `${checklistItemRef.NoticeId}/${checklistItemRef.ChecklistItem.Name}`;

            this.#UnprocessedChecklistItemRefs[key] = checklistItemRef;

        } else if (Notice.CanConvert(message)) {

            const notice = Notice.ConvertFromObj(message);

            if (DataService.IsDismissed(notice.Id)) {
                this.#FileSystemMessagePump.RemoveFile(filename);
                DataService.ClearDismissed(notice.Id);
            } else {
                DataService.DisplayNotice(notice);
            }

        } else if (Command.CanConvert(message)) {

            const command = Command.ConvertFromObj(message);

            if (command.Id.toLowerCase() === BuiltInCommandIds.Dismiss) {

                if (NoticeRef.CanConvert(command.Args)) {

                    const noticeRef = NoticeRef.ConvertFromObj(command.Args);

                    DataService.DismissNotice(noticeRef.NoticeId);
                }
            }
        }
    }

    #ProcessQueuedMessages() {

        const removeList = [];

        for (let key in this.#UnprocessedChecklistItemRefs) {

            const checklistItemRef = this.#UnprocessedChecklistItemRefs[key];

            if (DataService.NoticeList.HasNotice(checklistItemRef.NoticeId)) {

                DataService.UpdateChecklistItem(checklistItemRef);

                removeList.push(key);
            }
        }

        for (const key of removeList) {
            delete this.#UnprocessedChecklistItemRefs[key];
        }

    }

    #CreateFileSystemMessagePump() {

        return new FileSystemMessagePump(
            "CleckTech.HTML.Notify-FileSystemMessagePump",
            (filename) => this.#FileSystemFileFilterRegEx.test(filename),
            (filename, message) => this.#FileSystemMessageReceived(filename, message)
        );
    }

    #CreateDirectorySelection() {
        return HTML.Create({
            tag: "menu-button",
            properties: {
                innerText: "Message Directory"
            },
            events: {
                click: (event) => {
                    this.#FileSystemMessagePump.Show();
                }
            }
        });
    }

    #CreateHorizontalMenu() {

        return HTML.Create({
            tag: "horizontal-menu",
            children: [
                HTML.Create({
                    tag: "menu-more-button",
                    properties: {
                        innerText: "..."
                    }
                }),

                HTML.Create({
                    tag: "menu-button-bar",
                    children: [
                        this.#CreateDirectorySelection()
                    ]
                }),
            ],
        });
    }

    #GetNoticeList() {
        DataService.GetNoticeList(
            async data => {
                this.#DisplayNoticeList();
            },
            response => {
                console.error("Failed to get notice list.");
            }
        );
    }

    #StackNotice(notice) {
        DataService.StackNotice(
            notice.Id,
            response => {
                this.#GetNoticeList();
            },
            response => {
                console.error("Failed to stack notice.");
            }
        );
    }

    #UnStackNotice(notice) {
        DataService.UnStackNotice(
            notice.Id,
            response => {
                this.#GetNoticeList();
            },
            response => {
                console.error("Failed to un-stack notice.");
            }
        );
    }

    #DismissNotice(notice) {
        DataService.DismissNotice(
            notice.Id,
            response => {
                this.#GetNoticeList();
            },
            response => {
                console.error("Failed to dismiss notice.");
            }
        );
    }

    #KeepNotice(notice) {
        DataService.KeepNotice(
            notice.Id,
            response => {
                this.#GetNoticeList();
            },
            response => {
                console.error("Failed to keep notice.");
            }
        );
    }

    #OpenNotice(notice) {
        window.open(notice.LinkUrl.Value);
    }

    /** @param {Command} command */
    #CommandHandler(command) {

        if (command.Id === BuiltInCommandIds.Dismiss) {
            this.#DismissNotice(command.Args.Notice);
        }

        if (command.Id === BuiltInCommandIds.Keep) {
            this.#KeepNotice(command.Args.Notice);
        }

        if (command.Id === BuiltInCommandIds.Open) {
            this.#OpenNotice(command.Args.Notice);
        }

        if (command.Id === BuiltInCommandIds.Stack) {
            this.#StackNotice(command.Args.Notice);
        }

        if (command.Id === BuiltInCommandIds.UnStack) {
            this.#UnStackNotice(command.Args.Notice);
        }
    }

    #DisplayNoticeList() {

        // Add or Update notice elements
        for (let noticeId in DataService.NoticeList.Collection) {

            let notice = DataService.NoticeList.GetNotice(noticeId);

            let ncId = NoticeControl.GenerateElementId(notice.Id);

            let noticeControl = document.getElementById(ncId);

            if (noticeControl === null) {

                noticeControl = new NoticeControl(
                    notice,
                    command => this.#CommandHandler(command),
                );

                this.#ContentBox.append(noticeControl);
            } else {
                noticeControl.Update(notice);
            }
        }

        // Collect read and dismissed notices
        let removeList = [];
        let readList = [];
        let unreadCount = 0;

        for (let i = 0; i < this.#ContentBox.children.length; i++) {

            let ncElement = this.#ContentBox.children[i];

            if (!(ncElement.NoticeId in DataService.NoticeList.Collection)) {

                removeList.push(ncElement);

            } else if (ncElement.IsRead) {

                readList.push(ncElement);

            } else {
                unreadCount++;
            }
        }

        // Remove dismissed notices
        removeList.forEach(element => this.#ContentBox.removeChild(element));

        // Reposition read notices at the end
        readList.forEach(element => this.#ContentBox.append(element));

        // Display an app badge (if installed)
        this.#SetBadge(unreadCount);
    }

    #SetBadge(/** @type {int} */ unreadCount) {

        const windowUrl = new URL(window.location.href);

        if (unreadCount > 99) {
            unreadCount = 99;
        }

        if (windowUrl.origin === "file://") {

            // Set badge by reassigning the Shortcut Icon for the file
            if (unreadCount > 0) {
                this.#IconBadge.Image = Resources.Icons.AppWithUnread;
                this.#IconBadge.Text = unreadCount;
            } else {
                this.#IconBadge.Image = Resources.Icons.App;
                this.#IconBadge.Text = "";
            }

            if (this.#ShortcutIcon !== null) {
                this.#ShortcutIcon.href = `data:image/svg+xml;base64,${btoa(this.#IconBadge.innerHTML)}`;
            }

        } else {

            // Set badge using browser-specific APIs
            try {

                if (unreadCount > 0) {
                    navigator.setAppBadge(unreadCount).then();
                } else {
                    navigator.clearAppBadge().then();
                }

            } catch {}

        }
    }

    static FormatDateFull(dateValue) {
        return dateValue.toLocaleDateString(
            'en-US',
            {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long',
                hour: 'numeric',
                minute: 'numeric',
                hour12: true,
            }
        )
    }
}

window.App = new App();