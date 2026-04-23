import mongoose from "mongoose";

const uriSchema = new mongoose.Schema({
    originalURL : {
        type : String,
        required : true
    },
    shortURL : {
        type : String,
        required : true
    },
}, {timestamps : true});

export const uriModel = mongoose.model('uri', uriSchema);
