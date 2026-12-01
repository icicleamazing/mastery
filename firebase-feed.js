const firebaseConfig = {
    apiKey: "AIzaSyD3ifcPK15Sc_W9okCp40_9bgP2X5UbO0c",
    authDomain: "chatingggs.firebaseapp.com",
    projectId: "chatingggs",
    storageBucket: "chatingggs.firebasestorage.app",
    messagingSenderId: "571152757062",
    appId: "1:571152757062:web:6da0ee52f9cf0e6f54f547"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

function setupFeed({ collection, newestFirst, scrollToBottom }) {
    const list = document.getElementById("feed-list");
    const nameInput = document.getElementById("feed-name");
    const textInput = document.getElementById("feed-text");
    const sendBtn = document.getElementById("feed-submit");
    if (!list) return;

    // Remember the visitor's name for next time
    try { nameInput.value = localStorage.getItem("mastery-blog-name") || ""; } catch {}

    let lastSent = 0;

    function render(docs) {
        list.innerHTML = "";
        if (docs.length === 0) {
            const p = document.createElement("p");
            p.textContent = "Nothing here yet. Be the first!";
            list.appendChild(p);
            return;
        }
        docs.forEach(doc => {
            const d = doc.data();
            const box = document.createElement("div");
            box.className = "comment";

            const header = document.createElement("div");
            header.className = "comment-header";

            const who = document.createElement("strong");
            who.textContent = d.name;

            const when = document.createElement("span");
            when.textContent = d.date ? d.date.toDate().toLocaleString() : "sending...";

            header.append(who, when);

            const body = document.createElement("p");
            body.className = "comment-body";
            body.textContent = d.text;

            box.append(header, body);
            list.appendChild(box);
        });
        if (scrollToBottom) list.scrollTop = list.scrollHeight;
    }

    // Live listener: updates whenever anyone posts
    collection
        .orderBy("date", "desc")
        .limit(100)
        .onSnapshot(
            snap => {
                const docs = snap.docs;
                render(newestFirst ? docs : docs.slice().reverse());
            },
            err => {
                console.error(err);
                list.textContent = "Couldn't load messages right now.";
            }
        );

    async function send() {
        const name = nameInput.value.trim() || "Anonymous";
        const text = textInput.value.trim();
        if (!text) return;
        if (Date.now() - lastSent < 3000) return; // 3-second cooldown against spam

        lastSent = Date.now();
        sendBtn.disabled = true;
        try {
            await collection.add({
                name: name.slice(0, 40),
                text: text.slice(0, 500),
                date: firebase.firestore.FieldValue.serverTimestamp()
            });
            textInput.value = "";
            try { localStorage.setItem("mastery-blog-name", name); } catch {}
        } catch (e) {
            console.error(e);
            alert("Couldn't send your message. Please try again.");
        }
        sendBtn.disabled = false;
    }

    sendBtn.addEventListener("click", send);
    textInput.addEventListener("keydown", e => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
        }
    });
}
