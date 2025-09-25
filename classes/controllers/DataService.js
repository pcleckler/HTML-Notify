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

        if (DataService.#NoticeList === null) {
            return (new NoticeCollection());
        }

        return DataService.#NoticeList;
    }

    static GetNoticeList(successCallback, failureCallback) {

        try {

            if (DataService.#NoticeList === null) {

                setTimeout(async () => {

                    const obj = await DataService.#LoadNoticeList(DataService.#StorageKey);

                    if (obj !== undefined && obj !== null && NoticeCollection.CanConvert(obj)) {
                        DataService.#NoticeList = NoticeCollection.ConvertFromObj(obj);
                    } else {
                        DataService.#NoticeList = new NoticeCollection();

                        DataService.Save();
                    }

                }, 1);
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

    static UpdateChecklistItem(checklistItemRef, successCallback, failureCallback) {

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

    static DismissNotice(noticeId, successCallback, failureCallback) {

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

    static UnStackNotice(noticeId, successCallback, failureCallback) {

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

    static StackNotice(noticeId, successCallback, failureCallback) {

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

    static KeepNotice(noticeId, successCallback, failureCallback) {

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

            DataService.Save();
        }
    }

    /**
     * @returns {object}
     */
    static #GetNoticeList() {

        return DataService.NoticeList.ConvertToObj();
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

            let notice = DataService.#NoticeList.GetNotice(noticeRef.NoticeId);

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

    static #Unstack(/** @type {Notice} */ notice) {

        notice.StackId = "";

        for (let noticeId in DataService.#NoticeList.Collection) {

            /** @type {Notice} */ const tempNotice = DataService.#NoticeList.GetNotice(noticeId);

            if (tempNotice.StackId === notice.Id && tempNotice.GroupId === notice.GroupId) {
                tempNotice.StackId = "";
            }
        }
    }

    static #Stack(/** @type {Notice} */ notice) {

        notice.StackId = notice.Id;

        for (let noticeId in DataService.#NoticeList.Collection) {

            /** @type {Notice} */ const tempNotice = DataService.#NoticeList.GetNotice(noticeId);

            if (tempNotice.Id !== notice.Id && tempNotice.GroupId === notice.GroupId) {
                tempNotice.StackId = notice.Id;
            }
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

            existingNotice.Title.Value = updatedNotice.Title.Value;
            existingNotice.Description.Value = updatedNotice.Description.Value;
            existingNotice.Generated.Value = updatedNotice.Generated.Value;

            if (existingNotice.Title.IsModified || existingNotice.Description.IsModified) {
                dataUpdated = true;
            }

            // Add/Update fields
            updatedNotice.Fields.forEach(uf => {

                let updatedFieldFound = false;

                for (let i = 0; i < existingNotice.Fields.length; i++) {

                    let ef = existingNotice.Fields[i];

                    if (ef.Name === uf.Name) {
                        ef.Value = uf.Value;
                        updatedFieldFound = true;

                        if (ef.IsModified) {
                            dataUpdated = true;
                        }

                        break;
                    }
                }

                if (!updatedFieldFound) {

                    existingNotice.Fields.push(uf);

                    dataUpdated = true;
                }
            });

            // Remove fields
            /** @type {Field[]} */ let newFieldList = [];

            existingNotice.Fields.forEach(ef => {

                let existingFieldFound = false;

                for (let i = 0; i < updatedNotice.Fields.length; i++) {

                    let uf = updatedNotice.Fields[i];

                    if (ef.Name === uf.Name) {
                        existingFieldFound = true;
                        break;
                    }
                }

                if (existingFieldFound) {
                    newFieldList.push(ef);
                }
            });

            dataUpdated |= (existingNotice.Fields.length > newFieldList.length);

            existingNotice.Fields = newFieldList;

            // Add/Update badges
            updatedNotice.Badges.forEach(ub => {

                let updatedBadgeFound = false;

                for (let i = 0; i < existingNotice.Badges.length; i++) {

                    let eb = existingNotice.Badges[i];

                    if (eb.Id === ub.Id) {
                        eb.Text.Value = ub.Text.Value;
                        eb.ImageUrl.Value = ub.ImageUrl.Value;
                        eb.LinkUrl.Value = ub.LinkUrl.Value;
                        eb.Tooltip.Value = ub.Tooltip.Value;
                        updatedBadgeFound = true;

                        if (eb.IsModified) {
                            dataUpdated = true;
                        }

                        break;
                    }
                }

                if (!updatedBadgeFound) {
                    existingNotice.Badges.push(ub);

                    dataUpdated = true;
                }
            });

            // Mark badges removed
            existingNotice.Badges.forEach(eb => {

                let existingBadgeFound = false;

                for (let i = 0; i < updatedNotice.Badges.length; i++) {

                    let ub = updatedNotice.Badges[i];

                    if (eb.Id === ub.Id) {
                        existingBadgeFound = true;
                        break;
                    }
                }

                if (!existingBadgeFound) {
                    eb.IsRemoved = true;
                    dataUpdated = true;
                }
            });

            // Add checklist items. Note that checklist items are not updated here or removed.
            updatedNotice.ChecklistItems.forEach(uci => {

                let existingChecklistItemFound = false;

                for (let i = 0; i < existingNotice.ChecklistItems.length; i++) {

                    let eci = existingNotice.ChecklistItems[i];

                    if (eci.Name === uci.Name) {
                        existingChecklistItemFound = true;
                        break;
                    }
                }

                if (!existingChecklistItemFound) {
                    existingNotice.ChecklistItems.push(uci);

                    dataUpdated = true;
                }
            });

            // Finish Up
            if (dataUpdated) {

                existingNotice.IsRead = false;

                unstackList.push(existingNotice);

                updated.AddNotice(existingNotice.Id, existingNotice);
            }
        }

        // Unstack updated notices
        for (let i = 0; i < unstackList.length; i++) {

            let notice = unstackList[i];

            DataService.#Unstack(notice);

            if (!updated.HasNotice(notice.Id)) {
                updated.AddNotice(notice.Id, notice);
            }
        }

        DataService.Save();

        // Report the updated notices
        return updated;
    }

    static Save() {

        setTimeout(async () => {
            await DataService.#SaveNoticeList(DataService.#StorageKey, DataService.#NoticeList.ConvertToObj());
        }, 1)
    }

    static #OpenDB(namespace) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(namespace, 1);

            request.onupgradeneeded = (event) => {
                event.target.result.createObjectStore('NoticeList');
            };

            request.onsuccess = (event) => resolve(event.target.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    static async #SaveNoticeList(namespace, handle) {
        const db = await DataService.#OpenDB(namespace);
        const tx = db.transaction('NoticeList', 'readwrite');

        tx.objectStore('NoticeList').put(handle, 'NoticeList');

        return tx.complete;
    }

    static async #LoadNoticeList(namespace) {
        const db = await DataService.#OpenDB(namespace);

        return new Promise((resolve, reject) => {
            const tx = db.transaction('NoticeList', 'readonly');

            const request = tx.objectStore('NoticeList').get('NoticeList');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}