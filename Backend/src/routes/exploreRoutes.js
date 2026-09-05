const express = require("express");
const { userAuth } = require("../middlewares/userAuth");
const { 
    getExploreMetrics, 
    getPublicProjects, 
    getExploreDevelopers, 
    getLeaderboard, 
    globalSearch 
} = require("../controllers/exploreController");

const exploreRouter = express.Router();

exploreRouter.get("/metrics", userAuth, getExploreMetrics);
exploreRouter.get("/projects", userAuth, getPublicProjects);
exploreRouter.get("/developers", userAuth, getExploreDevelopers);
exploreRouter.get("/leaderboard", userAuth, getLeaderboard);
exploreRouter.get("/search", userAuth, globalSearch);

module.exports = exploreRouter;
