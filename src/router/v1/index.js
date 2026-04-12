const express = require("express");
const router = express.Router();

const authRouter = require('../authRouter/auth.route')
const chatRoutes = require("../navigation/chat.route");
const messageRoutes = require("../navigation/message.route");
const mediaRouter = require("../navigation/media.route");
const groupRouter = require("../navigation/group.route");


const allRouters = [
    {
        path:"/auth",
        router:authRouter
    },
    // {
    //     path:"/chats",
    //     router:chatRoutes
    // },
    {
        path:"/messages",
        router:messageRoutes
    },
    {
        path:"/media",
        router:mediaRouter
    },
    {
        path:"/group",
        router:groupRouter
    }
]

allRouters.forEach((route) => {
  router.use(route.path, route.router);
});


module.exports = router;
