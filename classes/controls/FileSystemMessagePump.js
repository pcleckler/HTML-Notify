"use strict";

class FileSystemMessagePump extends HTMLElement {

    static TagName = "filesystem-message-pump";

    #StoragePrefix = `FileSystemMessagePump-${Objects.GetUniqueId()}`; // default, overridden in constructor

    #MonitorIntervalPeriod = 5000; // ms default, overridden in constructor

    #DirHandle = null;
    #PriorDirHandle = null;
    #MonitorTimerHandle = null;

    #MessageAvailableCallback = null;
    #FileFilterCallback = null;

    /** @type {HTMLElement} */
    #FirstSelectionElement = null;

    /** @type {HTMLElement} */
    #ExistingSelectionElement = null;

    #RemoveList = {};

    get DirectorySelected() {
        return this.#DirHandle !== null;
    }

    constructor(
        storagePrefix,
        fileFilterCallback,
        messageAvailableCallback,
        monitorIntervalPeriod = 5000 /* ms */,
    ) {
        super();

        this.#StoragePrefix = storagePrefix;

        this.#MonitorIntervalPeriod = monitorIntervalPeriod;
        this.#FileFilterCallback = fileFilterCallback;
        this.#MessageAvailableCallback = messageAvailableCallback;

        this.append(
            HTML.Create({
                tag: "p",
                properties: {
                    innerText: "Your browser does not allow this program to access local files without permission."
                }
            }),
            HTML.Create({
                tag: "p",
                properties: {
                    innerText: "Please use the options below to select the folder this program can use to manage notifications submitted for display."
                }
            }),
        );

        this.append(
            this.#ExistingSelectionElement = this.#CreateExistingSelectionElement()
        );

        this.append(
            this.#FirstSelectionElement = this.#CreateFirstSelectionElement(),
            HTML.Create({
                tag: "p",
                properties: {
                    innerText: "This program will read and delete files with extension '.json' from this folder."
                }
            })
        );

        this.Show();
    }

    Hide() {
        HTML.SetStyle(this, {display: "none"});
    }

    Show() {

        setTimeout(async () => {

            this.#PriorDirHandle = await this.#loadHandle(this.#StoragePrefix);

            if (this.#PriorDirHandle !== undefined && this.#PriorDirHandle !== null) {

                const messageFolder = this.#PriorDirHandle.name;

                this.#ExistingSelectionElement.innerText = `Use Message Folder "${messageFolder}"`;

                HTML.SetStyle(this.#ExistingSelectionElement, {display: "block"});
            }

        }, 1);

        HTML.SetStyle(this, {display: "flex"});
    }

    RemoveFile(fileName) {
        this.#RemoveList[fileName] = true;
    }

    async WriteFile(filename, data) {

        if (this.#DirHandle === null) {
            throw "Output directory not available.";
        }

        const newFileHandle = await this.#DirHandle.getFileHandle(filename, { create: true });

        const writable = await newFileHandle.createWritable();

        await writable.write(JSON.stringify(data));
        await writable.close();
    }

    #CreateFirstSelectionElement() {

        return HTML.Create({
            tag: "selection-button",
            properties: {
                innerText: "Select a Message folder"
            },
            events: {
                click: async () => {
                    await this.#SelectDirectory(false);
                }
            }
        });
    }

    #CreateExistingSelectionElement() {

        return HTML.Create({
            tag: "selection-button",
            style: {
                display: "none"
            },
            properties: {
                innerText: "Use Existing Message Folder"
            },
            events: {
                click: async () => {
                    await this.#SelectDirectory(true);
                }
            }
        });
    }

    async #SelectDirectory(loadPrior) {

        try {

            if (this.#MonitorTimerHandle !== null) {
                clearInterval(this.#MonitorTimerHandle);
            }

            let priorHandle = undefined;

            if (loadPrior) {
                priorHandle = this.#PriorDirHandle;
            }

            if (priorHandle && await this.#verifyPermission(priorHandle)) {
                this.#DirHandle = priorHandle;
            } else {
                this.#DirHandle = await window.showDirectoryPicker();

                if (!(await this.#verifyPermission(this.#DirHandle))) {
                    return;
                }

                await this.#saveHandle(this.#StoragePrefix, this.#DirHandle);

                this.#PriorDirHandle = this.#DirHandle;
            }

            this.#MonitorTimerHandle = setInterval(async () => {

                await this.#MonitorDirectory();

            }, this.#MonitorIntervalPeriod);

            this.Hide();

        } catch (e) {
            console.error("Folder access cancelled or failed.", e);
        }
    }

    async #MonitorDirectory() {

        try {

            let fileList = [];

            for await (const entry of this.#DirHandle.values()) {

                if (entry.kind !== 'file') continue;

                if (this.#FileFilterCallback !== null) {
                    if (!this.#FileFilterCallback(entry.name)) {
                        continue;
                    }
                }

                fileList.push({
                    entry: entry,
                    file: await entry.getFile()
                });
            }

            for (let fileInfo of fileList.sort((a,b) => a.file.lastModified - b.file.lastModified)) {

                const entry = fileInfo.entry;
                const file = fileInfo.file;

                try {

                    let obj = null;

                    try {
                        obj = JSON.parse(await file.text());
                    } catch (e3) {
                        // Ignore
                        continue
                    }

                    if (obj !== null && this.#MessageAvailableCallback !== null) {
                        this.#MessageAvailableCallback(entry.name, obj);
                    }

                    // if (entry.name in this.#RemoveList) {

                    await this.#DirHandle.removeEntry(entry.name);

                    //  delete this.#RemoveList[entry.name];
                    // }

                    this.#RemoveList = {}; // Clear the list

                } catch (e2) {
                    console.error("Failed to read or delete file.", e2);
                }
            }

        } catch (e) {
            console.error("Failed to access directory files.", e);
        }
    }

    async #verifyPermission(dirHandle) {
        return (await dirHandle.requestPermission({mode: "readwrite"}) === "granted");
    }

    #openDB(namespace) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(namespace, 1);

            request.onupgradeneeded = (event) => {
                event.target.result.createObjectStore('handles');
            };

            request.onsuccess = (event) => resolve(event.target.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }

    async #saveHandle(namespace, handle) {
        const db = await this.#openDB(namespace);
        const tx = db.transaction('handles', 'readwrite');

        tx.objectStore('handles').put(handle, 'lastDir');

        return tx.complete;
    }

    async #loadHandle(namespace) {
        const db = await this.#openDB(namespace);

        return new Promise((resolve, reject) => {
            const tx = db.transaction('handles', 'readonly');

            const request = tx.objectStore('handles').get('lastDir');
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}

window.customElements.define(FileSystemMessagePump.TagName, FileSystemMessagePump);