"use strict";

/**
 * A structure for encapsulating a request to execute a command.
 */
class Command {

    static ObjKeys = {
        Id: "Id",
        Args: "Args"
    };

    /** @type {string} */ Id = "";
    /** @type {object} */ Args = {};

    /**
     * @param {string} id The identifier of the command.
     * @param {object} args An object whose properties are arguments of the command.
     */
    constructor({id, args}) {
        this.Id = id;
        this.Args = args;
    }

    ConvertToObj() {

        let obj = {};

        obj[Command.ObjKeys.Id] = this.Id;
        obj[Command.ObjKeys.Args] = this.Args;

        return obj;
    }

    static CanConvert(obj) {
        return Command.ObjKeys.Id in obj &&
            Command.ObjKeys.Args in obj;
    }

    static ConvertFromObj(obj) {

        if (!Command.CanConvert(obj)) {
            throw "Invalid Command JSON.";
        }

        let temp = new Command({id: "", args: {}});

        temp.Id = Objects.PropertyValueWithDefault(obj, ChecklistItem.ObjKeys.Id, temp.Id);
        temp.Args = Objects.PropertyValueWithDefault(obj, ChecklistItem.ObjKeys.Args, temp.Args);

        return temp;
    }
}