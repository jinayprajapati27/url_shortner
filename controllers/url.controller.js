import { nanoid } from 'nanoid';
import { uriModel } from '../models/urlModel.js';

export const getLink = async (req, res) => {
    try {
        const { originalurl } = req.body;

        // if(!originalurl) return res.status(400).send('URI Not Found..!!');

        //If it's find in database not create new one.
        const findURI = await uriModel.findOne({ originalURL: originalurl });
        if (findURI) return res.status(201).json({ findURI });

        // if not found Create One.
        const shortUri = nanoid(8);
        const data = await uriModel.create({
            originalURL: originalurl,
            shortURL: shortUri
        });

        return res.status(201).json({ data });

    } catch (error) {
        return res.status(500).json({ Error: error.message, message: "Something went wrong", statusCode: 500 });
    }
}

export const redirectURL = async (req, res) => {
    try {
        const shortURL = req.params.shortURL;
        const data = await uriModel.findOne({ shortURL });
        res.redirect(data.originalURL);
    } catch (error) {
        return res.status(500).json({ Error: error.message, message: "Something went wrong", statusCode: 500 });
    }
}