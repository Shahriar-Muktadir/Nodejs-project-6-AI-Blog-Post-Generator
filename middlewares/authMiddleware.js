/**
 * Project name: AI blog Post generator
 * Author: Shahriar Muktadir
 * Description: This is Authentication middleware for this post generator to handle users
 * Date: 26.03.2026
 */

// Checking if the user logged in?
function isLoggedIn(req, res, next) {
    if(req.session.userId) {
        return next();
    }
    res.status(401).json({error: 'Unauthorized: Please log in'});
}

module.exports = { isLoggedIn };