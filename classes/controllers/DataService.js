"use strict";

class DataService {

    static #StorageKey = "CleckTech.HTML.Notify-NoticeList";

    /** @type {NoticeCollection} */
    static #NoticeList = null;

    static #DismissedNotices = {};

    static async #DoBasicGet(url, successCallback, failureCallback, responseTypeCallback) {

        fetch(url)

            .then(response => {
                if (response.ok) {
                    if (responseTypeCallback) {
                        return responseTypeCallback(response);
                    }
                } else {
                    if (failureCallback) {
                        failureCallback(response);
                    }
                }
            })

            .then(data => {
                if (successCallback) {
                    successCallback(data);
                }
            })

            .catch(response => {
                if (failureCallback) {
                    failureCallback(response);
                }
            });
    }

    static async #DoBasicPost(url, body, successCallback, failureCallback) {

        fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body)
        })

            .then(response => {
                if (response.ok) {
                    if (successCallback) {
                        successCallback(response);
                    }
                } else {
                    if (failureCallback) {
                        failureCallback(response);
                    }
                }
            })

            .catch(response => {
                if (failureCallback) {
                    failureCallback(response);
                }
            });
    }

    /** @type {NoticeCollection} */
    static get NoticeList() {
        return DataService.#NoticeList;
    }

    static async GetNoticeList(successCallback, failureCallback) {

        try {

            if (DataService.#NoticeList === null) {

                const obj = await DataService.#loadNoticeList(DataService.#StorageKey);

                if (obj !== undefined && obj !== null && NoticeCollection.CanConvert(obj)) {
                    DataService.#NoticeList = NoticeCollection.ConvertFromObj(obj);
                } else {
                    DataService.#NoticeList = new NoticeCollection();
                }
            }

            if (successCallback) {
                successCallback(DataService.#GetNoticeList());
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async DisplayNotice(notice, successCallback, failureCallback) {

        try {

            DataService.#DisplayNotice(notice);

            if (successCallback) {
                successCallback(notice);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async UpdateChecklistItem(checklistItemRef, successCallback, failureCallback) {

        try {

            DataService.#UpdateChecklistItem(checklistItemRef);

            if (successCallback) {
                successCallback(checklistItemRef);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async DismissNotice(noticeId, successCallback, failureCallback) {

        try {

            DataService.#DismissNotice(NoticeRef.ConvertFromObj({NoticeId: noticeId}));

            if (successCallback) {
                successCallback(noticeId);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async UnStackNotice(noticeId, successCallback, failureCallback) {

        try {

            DataService.#UnStackNotice(NoticeRef.ConvertFromObj({NoticeId: noticeId}));

            if (successCallback) {
                successCallback(noticeId);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async StackNotice(noticeId, successCallback, failureCallback) {

        try {

            DataService.#StackNotice(NoticeRef.ConvertFromObj({NoticeId: noticeId}));

            if (successCallback) {
                successCallback(noticeId);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static async KeepNotice(noticeId, successCallback, failureCallback) {

        try {

            DataService.#KeepNotice(NoticeRef.ConvertFromObj({NoticeId: noticeId}));

            if (successCallback) {
                successCallback(noticeId);
            }

        } catch (e) {
            if (failureCallback) {
                failureCallback(e);
            }
        }
    }

    static IsDismissed(noticeId) {
        return (noticeId in DataService.#DismissedNotices);
    }

    static ClearDismissed(noticeId) {
        if (DataService.IsDismissed(noticeId)) {
            delete DataService.#DismissedNotices[noticeId];
        }
    }

    static #DisplayNotice(/** @type {Notice} */ notice) {

        let noticeList = new NoticeCollection();

        noticeList.AddNotice(notice.Id, notice);

        DataService.#UpdateNoticeList(noticeList);
    }

    static #UpdateChecklistItem(/** @type {ChecklistItemRef} */ checklistItemRef) {

        if (!DataService.#NoticeList.HasNotice(checklistItemRef.NoticeId)) {
            return;
        }

        /** @type {Notice} */
        const notice = DataService.#NoticeList.GetNotice(checklistItemRef.NoticeId);

        const existingChecklistItem = notice.ChecklistItems.find(item => item.Name === checklistItemRef.ChecklistItem.Name);

        let dataUpdated = false;

        if (existingChecklistItem === undefined) {

            notice.ChecklistItems.push(checklistItemRef.ChecklistItem);

            dataUpdated = true;

        } else if (existingChecklistItem.Checked !== checklistItemRef.ChecklistItem.Checked) {

            dataUpdated = true;

            existingChecklistItem.Checked = checklistItemRef.ChecklistItem.Checked;
        }

        if (dataUpdated) {

            notice.IsRead = false;

            DataService.#Save();
        }
    }

    /**
     * @returns {object}
     */
    static #GetNoticeList() {
        return DataService.#NoticeList.ConvertToObj();
    }

    static #DismissNotice(/** @type {NoticeRef} */ noticeRef) {

        if (noticeRef !== null && DataService.#NoticeList.HasNotice(noticeRef.NoticeId)) {

            let notice = DataService.#NoticeList.GetNotice(noticeRef.NoticeId);

            DataService.#NoticeList.RemoveNotice(noticeRef.NoticeId);

            DataService.#Unstack(notice);

            DataService.#DismissedNotices[notice.Id] = true;
        }
    }

    static #UnStackNotice(/** @type {NoticeRef} */ noticeRef) {

        if (noticeRef !== null && DataService.#NoticeList.HasNotice(noticeRef.NoticeId)) {

            let notice = DataService.#GetNotice(noticeRef.NoticeId);

            DataService.#Unstack(notice);
        }
    }

    static #StackNotice(/** @type {NoticeRef} */ noticeRef) {

        if (noticeRef !== null && DataService.#NoticeList.HasNotice(noticeRef.NoticeId)) {

            let notice = DataService.#NoticeList.GetNotice(noticeRef.NoticeId);

            DataService.#Stack(notice);
        }
    }

    static #KeepNotice(/** @type {NoticeRef} */ noticeRef) {

        if (noticeRef !== null && DataService.#NoticeList.HasNotice(noticeRef.NoticeId)) {

            let notice = DataService.#NoticeList.GetNotice(noticeRef.NoticeId);

            notice.AcceptChanges();

            notice.IsRead = !notice.IsRead;
        }
    }

    /**
     * @param {NoticeCollection} noticeList List of notices with updates
     * @return {NoticeCollection} List of notices that were updated
     */
    static #UpdateNoticeList(noticeList) {

        let updated = new NoticeCollection();

        let unstackList = [];

        for (let noticeId in noticeList.Collection) {

            /** @type {Notice} */ let updatedNotice= noticeList.GetNotice(noticeId);

            if (!DataService.#NoticeList.HasNotice(updatedNotice.Id)) {
                DataService.#NoticeList.AddNotice(updatedNotice.Id, updatedNotice);
                continue;
            }

            let dataUpdated = false;

            /** @type {Notice} */ let existingNotice = DataService.#NoticeList.GetNotice(updatedNotice.Id);
        }
    }
}