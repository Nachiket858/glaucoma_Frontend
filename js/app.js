const API = "http://3.111.40.211:5000";

// ✅ Auto-login on page refresh
document.addEventListener("DOMContentLoaded", () => {
  const token = localStorage.getItem("token");

  if (token) {
    // User is already logged in
    document.getElementById("auth").style.display = "none";
    document.getElementById("app").style.display = "block";
  } else {
    // User not logged in
    document.getElementById("auth").style.display = "block";
    document.getElementById("app").style.display = "none";
  }
});


function signup() {
  fetch(API + "/auth/signup", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      name: s_name.value,
      email: s_email.value,
      mobile: s_mobile.value,
      dob: s_dob.value,
      password: s_password.value
    })
  })
  .then(r => r.json())
  .then(d => alert(JSON.stringify(d, null, 2)));
}

function login() {
  fetch(API + "/auth/login", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({
      email: l_email.value,
      password: l_password.value
    })
  })
  .then(r => r.json())
  .then(d => {
    if (d.access_token) {
      localStorage.setItem("token", d.access_token);
      document.getElementById("auth").style.display = "none";
      document.getElementById("app").style.display = "block";
    } else {
      alert("Login failed");
    }
  });
}

function predict() {
  const file = document.getElementById("image").files[0];
  const fd = new FormData();
  fd.append("image", file);

  fetch(API + "/predict", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + localStorage.getItem("token")
    },
    body: fd
  })
  .then(r => r.json())
  .then(d => result.innerText = JSON.stringify(d, null, 2));
}


function getHistory() {
  const token = localStorage.getItem("token");

  if (!token) {
    alert("Not logged in");
    return;
  }

  fetch(API + "/user/history", {
    method: "GET",
    headers: {
      "Authorization": "Bearer " + token
    }
  })

  .then(res => {
    // console.log("History response:", res);
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    return res.json();
  })
  .then(data => {
    console.log("History data:", data);
    const historyDiv = document.getElementById("history");
    historyDiv.innerHTML = ""; // clear old data

    if (data.length === 0) {
      historyDiv.innerHTML = "<p>No history found</p>";
      return;
    }

    data.forEach(item => {
      const card = document.createElement("div");
      card.style.border = "1px solid #444";
      card.style.margin = "10px 0";
      card.style.padding = "10px";

      let imgHtml = "<p>No image</p>";

      if (item.image_base64 && item.image_content_type) {
        imgHtml = `
          <img 
            src="data:${item.image_content_type};base64,${item.image_base64}"
            style="max-width:200px; display:block; margin-top:10px;"
          />
        `;
      }

      // card.innerHTML = `
      //   <b>Prediction:</b> ${item.prediction}<br>
      //   <b>Confidence:</b> ${item.confidence}<br>
      //   <b>Time:</b> ${new Date(item.timestamp).toLocaleString()}
      //   ${imgHtml}
      // `;


      card.innerHTML = `
  <b>Prediction:</b> ${item.prediction}<br>
  <b>Confidence:</b> ${item.confidence}<br>
  <b>Time:</b> ${
    item.timestamp?.$date
      ? new Date(item.timestamp.$date).toLocaleString()
      : "N/A"
  }
  ${imgHtml}
`;

      historyDiv.appendChild(card);
    });
  })
  .catch(err => {
    console.error("History error:", err);
    alert("Failed to load history");
  });
}



function logout() {
  localStorage.removeItem("token");
  location.reload();
}
er