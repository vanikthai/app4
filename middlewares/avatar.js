/* =====================================================
   Avatar Middleware
===================================================== */

export default function avatarMiddleware(req, res, next) {

  res.locals.getAvatar = function(user){

    if (user && user.profile_picture) {

      const path = String(user.profile_picture).replace(/^\/+/, "");

      return "/app4/app4/" + path;

    }

    return "/app4/profile/default-user.png";

  };

  next();

}