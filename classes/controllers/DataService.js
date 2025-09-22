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

    static DisplayNotice(notice, successCallback, failureCallback) {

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

        // TODO: Continue porting here
    }
}