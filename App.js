"use strict";


import {DataService. from "./modules/controllers/DataService.mjs";

class App {

    #UpdateIntervalMs = 3000;

    /** @type {NoticeCollection} */ #NoticeList = null;
    /** @type {NoticeCollection} */ #LastNoticeList = null;
    /** @type {NoticeCollection} */ #KeptNoticeList = null;

    /** @type { HTMLElement } */
    #ContentBox = null;

    constructor() {

        document.body.append(
            this.#ContentBox = HTML.Create({
                tag: "content-box"
            })
        );

        setInterval(() => {
            this.#GetNoticeList();
        }, this.#UpdateIntervalMs);

        this.#GetNoticeList();
    }

    #GetNoticeList() {
        DataService.GetNoticeList(
            data => {

                this.#LastNoticeList = this.#NoticeList;

                this.#NoticeList = NoticeCollection.ConvertFromObj(data);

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
                console.error("Failed to unstack notice.");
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
        for (let noticeId in this.#NoticeList.Collection) {

            let notice = this.#NoticeList.Collection[noticeId];

            let ncId = NoticeControl.GenerateElementId(noticeId);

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

            if (!(ncElement.NoticeId in this.#NoticeList.Collection)) {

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
        try {

            if (unreadCount > 0) {
                navigator.setAppBadge(unreadCount).then();
            } else {
                navigator.clearAppBadge().then();
            }

        } catch {}
    }

    #UpdateNoticeList() {
        DataService.UpdateNoticeList(
            this.#NoticeList.ConvertToObj(),
            response => {
                this.#GetNoticeList();
            },
            response => {
                console.error("Failed to update notice list.");
            }
        );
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