import { request } from "./request.js";

/**
 * USERS
 */

export async function getUsers(){

  return request(
    "get",
    "/api/app3/users"
  );

}

export async function getUserById(id){

  return request(
    "get",
    `/api/app3/users/${id}`
  );

}

export async function getUserByUsername(username){

  return request(
    "get",
    `/api/app3/users/username/${username}`
  );

}

export async function loginUser(username,password){

  return request(
    "post",
    "/api/app3/users/login",
    {username,password}
  );

}

export async function deleteUser(username){

  return request(
    "delete",
    `/api/app3/users/${username}`
  );

}