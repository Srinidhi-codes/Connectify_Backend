"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var userControllers_js_1 = require("../controllers/userControllers.js");
var router = express_1.default.Router();
router.post("/login", userControllers_js_1.loginUser);
router.post("/verify", userControllers_js_1.verifyUser);
exports.default = router;
