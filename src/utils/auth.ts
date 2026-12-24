const TOKEN_KEY = "admin-token";
import Cookies from "js-cookie";

function getToken(): string {
  // return localStorage.getItem(TOKEN_KEY) || "";
  return Cookies.get(TOKEN_KEY) || "";
}

function setToken(token: string) {
  // return localStorage.setItem(TOKEN_KEY, token);
  return Cookies.set(TOKEN_KEY, token);
}

function clearToken() {
  return Cookies.remove(TOKEN_KEY);
}

export { getToken, setToken, clearToken };
