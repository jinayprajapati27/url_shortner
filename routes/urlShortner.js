import express from 'express';
import {getLink, redirectURL} from '../controllers/url.controller.js';

const route = express.Router();

// route.get('/',)
route.post('/getLink', getLink);
route.get('/:shortURL',redirectURL)

export default route;
