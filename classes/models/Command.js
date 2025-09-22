"use strict";

class Command {
    /**
     * @param {string} id The identifier of the command.
     * @param {object} args An object whose properties are arguments of the command.
     */
    constructor({id, args}) {
        this.Id = id;
        this.Args = args;
    }

    Id = "";
    Args = {};
}