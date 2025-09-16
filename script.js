async function register() {
  const id = document.getElementById("regId").value;
  const password = document.getElementById("regPass").value;

  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, password }),
  });

  const data = await res.json();
  alert(JSON.stringify(data));
}

async function login() {
  const id = document.getElementById("loginId").value;
  const password = document.getElementById("loginPass").value;

  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, password }),
  });

  const data = await res.json();
  if (res.ok) {
    document.getElementById("auth").style.display = "none";
    document.getElementById("dashboard").style.display = "block";
    document.getElementById("userId").textContent = id;
  } else {
    alert(JSON.stringify(data));
  }
}

async function checkAuth() {
  const res = await fetch("/api/auth/check");
  const data = await res.json();
  alert(JSON.stringify(data));
}