(function () {
  "use strict";

  var page = document.body.getAttribute("data-page");
  if (sessionStorage.getItem("tutor-emotion-entry") !== "1") {
    if (window.TutorEmbed && TutorEmbed.go("../proto.html?from=practice")) return;
    location.replace("../proto.html?from=practice");
    return;
  }

  function ready(fn) {
    if (window.AIQuota) AIQuota.ready().then(fn);
    else fn();
  }

  function loadDeck() {
    return fetch("data/emotion-deck.json?v=36").then(function (res) { return res.json(); }).then(function (data) {
      (data.items || []).forEach(function (item) {
        if (!item.suit) item.suit = suitOf(item.word);
        if (item.scene && !item.scene.suit) item.scene.suit = item.suit;
      });
      return data;
    });
  }

  function session() {
    try { return JSON.parse(sessionStorage.getItem("tutor-emotion-session") || "null"); }
    catch (e) { return null; }
  }

  function saveSession(data) {
    sessionStorage.setItem("tutor-emotion-session", JSON.stringify(data));
  }

  function quotaLine() {
    if (!window.AIQuotaUI) return "";
    return AIQuotaUI.costHint("emotion");
  }

  function paintLeft() {
    var node = document.getElementById("emo-left-num") || document.getElementById("emo-left");
    if (node && window.AIQuota) node.textContent = AIQuota.quotaText();
  }

  if (page === "greet") ready(bootGreet);
  if (page === "draw") ready(bootDraw);
  if (page === "study") ready(bootStudy);

  function bootGreet() {
    if (window.TutorEmbed && TutorEmbed.go("../proto.html?from=practice")) return;
    location.replace("../proto.html?from=practice");
  }

  function suitOf(word) {
    if (/怒|厌|烦|憎|恨|妒|醋|火|气|躁|冒犯|抗拒|抵触|排斥|不满|不服|暴躁|猜忌|指责|控制|固执|嫌弃|恶心|讨厌|反感|不甘|别扭/.test(word)) return "怒";
    if (/怕|惧|慌|恐|虑|忧|紧|忐忑|焦虑|紧张|担心|胆小|不安|吃惊|惊讶|震惊|震撼|错愕|诧异|茫然|困惑|疑惑|意外|不知所措|局促|羞怯|难为情|害羞|讨好|小心|僵硬|焦灼|着急|羡慕|惶/.test(word)) return "惧";
    if (/哀|伤|难过|哭|委屈|孤|落|累|闷|沉|酸|失落|失望|遗憾|沮丧|空虚|无助|疲惫|迷茫|忽略|自卑|羞耻|愧|疚|自责|遗弃|无望|绝望|悲观|冷落|轻视|否定|冤枉|心寒|煎熬|压抑|倦怠|耗竭|无力|创伤|窒息|麻木|卑微|脆弱|隐忍|怀旧|堵|发沉|憋|隔|疏|揪|窘|堪|懊|空洞|价值|配得|苛|罪|竭/.test(word)) return "哀";
    return "喜";
  }

  function bootDraw() {
    var mode = new URLSearchParams(location.search).get("mode") === "scene" ? "scene" : "word";
    var relation = "全部";
    var suit = "";
    var visible = false;
    var source = [];
    var pool = [];
    var cards = [];
    var cursor = 0;
    var placed = null;
    var slot = document.getElementById("slot");
    var deckEl = document.getElementById("deck");
    var go = document.getElementById("go");
    var hint = document.getElementById("draw-hint");
    var relBar = document.getElementById("rel-bar");
    var eye = document.getElementById("eye");
    document.getElementById("draw-title").textContent = mode === "scene" ? "抽选情绪场景" : "抽选情绪词";
    paintLeft();
    if (window.AIQuota) AIQuota.onChange(function () {
      paintLeft();
      if (!go.hidden) go.querySelector("small").textContent = quotaLine();
    });
    go.hidden = true;

    var suitBar = document.getElementById("suit-bar");
    suitBar.addEventListener("click", function (event) {
      var button = event.target.closest("[data-suit]");
      if (!button) return;
      clearSlot();
      suit = button.getAttribute("data-suit");
      document.querySelectorAll("[data-suit]").forEach(function (node) {
        node.classList.toggle("is-on", node === button);
      });
      deal();
    });
    eye.addEventListener("click", function () {
      visible = !visible;
      deckEl.classList.toggle("is-visible", visible);
      eye.setAttribute("aria-pressed", visible ? "true" : "false");
      eye.setAttribute("aria-label", visible ? "牌面可见" : "牌面不可见");
      eye.classList.toggle("is-on", visible);
      paintHint();
    });
    deckEl.addEventListener("pointerdown", onFanDown);
    go.addEventListener("click", function () {
      if (!placed) return;
      /* 情绪词的计费点：点「开始学习 / 开始认这个场面」时结算一次。
         选牌、翻牌、看词义都不扣；本次学习里的 Q仔提问也不再单独扣。 */
      go.disabled = true;
      AIQuotaUI.charge("emotion", function () { return true; })
        .then(function () {
          saveSession({ mode: mode, id: placed.id, suit: suit, relation: relation, paid: true, at: Date.now() });
          if (window.TutorEmbed && TutorEmbed.go("emotion-study.html")) return;
          location.href = "emotion-study.html";
        })
        .catch(function () {
          go.disabled = false;
        });
    });

    loadDeck().then(function (data) {
      source = data.items.filter(function (item) {
        return mode === "scene" ? item.scene : !item.demo;
      });
      if (mode === "scene") deal();
    });

    function currentPool() {
      if (mode === "scene") {
        if (!suit) return source.slice();
        return source.filter(function (item) {
          return item.scene && (item.scene.suit || item.scene.relation) === suit;
        });
      }
      return source.filter(function (item) { return suitOf(item.word) === suit; });
    }

    function shuffle(list) {
      for (var i = list.length - 1; i > 0; i -= 1) {
        var j = Math.floor(Math.random() * (i + 1));
        var swap = list[i];
        list[i] = list[j];
        list[j] = swap;
      }
      return list;
    }

    function deal() {
      pool = shuffle(currentPool());
      cursor = pool.length ? (pool.length - 1) / 2 : 0;
      deckEl.innerHTML = "";
      cards = pool.map(buildCard);
      cards.forEach(function (card) { deckEl.appendChild(card); });
      deckEl.classList.add("is-scatter");
      layout(true);
      paintHint();
      if (!pool.length) {
        hint.textContent = "这套里还没有牌，换一套看看。";
        slot.textContent = "这套是空的";
        return;
      }
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          deckEl.classList.remove("is-scatter");
          layout(false);
        });
      });
    }

    function paintHint() {
      if (mode === "scene") {
        hint.textContent = suit
          ? "左右滑动这一类的场面。拖进框里，再拖另一张就能换掉。"
          : "选喜、怒、哀、惧，或直接拖一张场面。四类都来自本体里的场景库。";
        if (!placed) slot.textContent = suit ? "把一张场面拖到这里" : "先选一类场面";
        return;
      }
      if (!suit) {
        hint.textContent = "选喜、怒、哀、惧。选中后牌会洗进底部。";
        if (!placed) slot.textContent = "先选一套牌";
        return;
      }
      hint.textContent = visible
        ? "左右滑动。看见想学的那张，拖进上面的框。再拖一张可以换掉。"
        : "左右滑动。把一张拖进框里才会翻开。再拖一张可以换掉。";
      if (!placed) slot.textContent = "把一张牌拖到这里";
    }

    function layout(scatter) {
      cards.forEach(function (card, i) {
        if (card.classList.contains("is-placed") || card.classList.contains("is-lifting")) return;
        var delta = i - cursor;
        var away = Math.abs(delta);
        var hidden = away > 3.2;
        card.style.visibility = hidden ? "hidden" : "visible";
        card.classList.toggle("is-center", away < 0.45);
        if (hidden) return;
        if (scatter) {
          card.style.transform = "translate(" + Math.round((Math.random() - 0.5) * 180) + "px," + Math.round((Math.random() - 0.5) * 30) + "px) rotate(" + Math.round((Math.random() - 0.5) * 24) + "deg)";
          card.style.zIndex = "1";
          return;
        }
        var x = delta * 78;
        var y = away * away * 7 + (away < 0.45 ? -10 : 0);
        var rot = delta * 8;
        var scale = Math.max(0.84, 1 - away * 0.05);
        card.style.transform = "translate(" + x + "px," + y + "px) rotate(" + rot + "deg) scale(" + scale + ")";
        card.style.zIndex = String(40 - Math.round(away * 8));
      });
    }

    function buildCard(item) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "playing" + (mode === "scene" ? " is-scene" : "");
      card.setAttribute("data-suit", mode === "scene" ? (item.scene.suit || item.scene.relation) : suit);
      card.innerHTML = '<div class="card-inner"><div class="card-face card-back"></div><div class="card-face card-front"><strong></strong><small></small></div></div>';
      card._item = item;
      if (mode === "scene") {
        card.querySelector("strong").textContent = item.scene.suit || item.scene.relation;
        card.querySelector("small").textContent = item.scene.prompt.slice(0, 14);
      } else {
        card._item = item;
        card.querySelector("strong").textContent = item.word;
        card.querySelector("small").textContent = item.tendency + " · " + item.strength;
      }
      return card;
    }

    function onFanDown(event) {
      if (!pool.length || event.target.closest(".eye")) return;
      var grabbed = event.target.closest(".playing");
      if (!grabbed || grabbed.classList.contains("is-placed")) grabbed = cards[Math.round(cursor)] || null;
      if (event.cancelable) event.preventDefault();
      try { deckEl.setPointerCapture(event.pointerId); } catch (error) { /* 合成事件没有指针捕获 */ }
      deckEl.classList.add("is-turning");
      var startX = event.clientX;
      var startY = event.clientY;
      var origin = cursor;
      var home = null;
      if (grabbed) {
        var deckBox = deckEl.getBoundingClientRect();
        var box = grabbed.getBoundingClientRect();
        home = {
          ox: box.left - deckBox.left,
          oy: box.top - deckBox.top,
          w: box.width,
          h: box.height
        };
      }
      var moved = false;
      var lifting = false;
      function move(ev) {
        var dx = ev.clientX - startX;
        var dy = ev.clientY - startY;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        moved = true;
        if (!lifting && dy < -10 && Math.abs(dy) > Math.abs(dx) * 0.55) lifting = true;
        if (lifting && grabbed) {
          deckEl.classList.remove("is-turning");
          liftCard(grabbed, ev, home, startX, startY);
          slot.classList.toggle("is-over", hit(ev));
          return;
        }
        cursor = clamp(origin - dx / 78, 0, Math.max(0, pool.length - 1));
        layout(false);
      }
      function up(ev) {
        deckEl.removeEventListener("pointermove", move);
        deckEl.removeEventListener("pointerup", up);
        deckEl.removeEventListener("pointercancel", up);
        deckEl.classList.remove("is-turning");
        slot.classList.remove("is-over");
        try { deckEl.releasePointerCapture(event.pointerId); } catch (error) { /* 已经松开 */ }
        if (lifting && grabbed && hit(ev)) {
          drop(grabbed, grabbed._item);
          return;
        }
        if (lifting && grabbed) releaseLift(grabbed);
        cursor = clamp(Math.round(cursor), 0, Math.max(0, pool.length - 1));
        layout(false);
      }
      deckEl.addEventListener("pointermove", move);
      deckEl.addEventListener("pointerup", up);
      deckEl.addEventListener("pointercancel", up);
    }

    function clamp(value, min, max) {
      return Math.max(min, Math.min(max, value));
    }

    function raiseFrame(on) {
      deckEl.classList.toggle("is-raising", on);
      document.querySelector(".draw-page").classList.toggle("is-raising", on);
      document.querySelector(".phone-frame").classList.toggle("is-raising", on);
    }

    function liftCard(card, ev, home, startX, startY) {
      if (!card.classList.contains("is-lifting")) raiseFrame(true);
      card.classList.add("is-lifting");
      card.style.position = "absolute";
      card.style.margin = "0";
      card.style.width = home.w + "px";
      card.style.height = home.h + "px";
      card.style.transform = "none";
      card.style.transition = "none";
      card.style.left = (home.ox + ev.clientX - startX) + "px";
      card.style.top = (home.oy + ev.clientY - startY) + "px";
      card.style.zIndex = "80";
      card.style.visibility = "visible";
    }

    function releaseLift(card) {
      card.classList.remove("is-lifting");
      card._px = null;
      card.style.position = "";
      card.style.margin = "";
      card.style.width = "";
      card.style.height = "";
      card.style.left = "";
      card.style.top = "";
      card.style.transform = "";
      card.style.transition = "";
      raiseFrame(false);
      if (card.parentNode !== deckEl && !card.classList.contains("is-placed")) deckEl.appendChild(card);
    }

    function clearSlot() {
      var old = slot.querySelector(".playing");
      if (!old) return;
      old.classList.remove("is-placed", "is-flipped", "is-lifting");
      old.style.position = "";
      old.style.width = "";
      old.style.height = "";
      old.style.left = "";
      old.style.top = "";
      old.style.transform = "";
      if (cards.indexOf(old) < 0) {
        deckEl.appendChild(old);
        cards.push(old);
        pool.push(old._item);
      } else {
        deckEl.appendChild(old);
      }
      slot.classList.remove("has-card");
      placed = null;
      go.hidden = true;
    }

    function hit(ev) {
      var box = slot.getBoundingClientRect();
      return ev.clientX > box.left && ev.clientX < box.right && ev.clientY > box.top && ev.clientY < box.bottom;
    }

    function drop(card, item) {
      if (!card || !item) return;
      releaseLift(card);
      if (slot.querySelector(".playing") && slot.querySelector(".playing") !== card) clearSlot();
      var chosen = item;
      placed = chosen;
      slot.textContent = "";
      slot.classList.add("has-card");
      slot.appendChild(card);
      card.classList.add("is-placed");
      card.style.visibility = "visible";
      card.style.transform = "";
      if (mode === "scene") {
        card.querySelector("strong").textContent = chosen.scene.suit || chosen.scene.relation;
        card.querySelector("small").textContent = chosen.scene.prompt;
      }
      requestAnimationFrame(function () { card.classList.add("is-flipped"); });
      layout(false);
      go.hidden = false;
      go.querySelector("b").textContent = "开始陪练";
      go.querySelector("small").hidden = true;
    }
  }

  function bootStudy() {
    var current = session();
    if (!current && new URLSearchParams(location.search).get("demo") === "1") {
      loadDeck().then(function (data) {
        if (!data.items || !data.items.length) {
          if (window.TutorEmbed && TutorEmbed.go("../proto.html?from=practice")) return;
          location.href = "../proto.html?from=practice";
          return;
        }
        saveSession({ id: data.items[0].id, mode: "word" });
        bootStudy();
      }).catch(function () {
        if (window.TutorEmbed && TutorEmbed.go("../proto.html?from=practice")) return;
        location.href = "../proto.html?from=practice";
      });
      return;
    }
    if (!current) {
      if (window.TutorEmbed && TutorEmbed.go("../proto.html?from=practice")) return;
      location.href = "../proto.html?from=practice";
      return;
    }
    var back = document.querySelector(".emo-nav a");
    if (back) {
      back.href = "emotion-draw.html?mode=" + (current.mode === "scene" ? "scene" : "word");
      back.setAttribute("aria-label", "返回抽卡");
    }
    paintLeft();
    AIQuota.onChange(paintLeft);
    var log = document.getElementById("log");
    loadDeck().then(function (data) {
      var item = data.items.filter(function (row) { return row.id === current.id; })[0];
      if (!item) return;
      if (current.mode === "scene") bootScene(log, item, data.items);
      else bootWord(log, item, data.items);
    });
  }

  function bootWord(log, item, all) {
    say(log, "agent", "这次我们学一个情绪词。先把意思、强度和身体感受看清楚，再决定要不要看它出现的场面。");
    var meta = document.createElement("div");
    meta.className = "emo-bubble";
    var owns = item.suit ? item.id + " · " + item.suit + "牌组" : item.id;
    meta.innerHTML =
      "<ul class='emo-meta'>" +
      "<li><b>词</b><span>" + escapeHtml(item.word) + "</span></li>" +
      "<li><b>倾向</b><span>" + escapeHtml(item.tendency) + "</span></li>" +
      "<li><b>强度</b><span>" + escapeHtml(item.strength) + "</span></li>" +
      "<li><b>意思</b><span>" + escapeHtml(item.meaning) + "</span></li>" +
      "<li><b>身体</b><span>" + escapeHtml((item.body || []).join("、") || "词表里这一条没有写身体感受") + "</span></li>" +
      "<li><b>例句</b><span>" + escapeHtml(item.example || "这一条没有例句") + "</span></li>" +
      "<li><b>本体</b><span>" + escapeHtml(owns) + "</span></li>" +
      "</ul>";
    var row = document.createElement("div");
    row.className = "emo-row";
    row.appendChild(meta);
    log.appendChild(row);
    say(log, "agent", "这就是「" + item.word + "」。下一步你想怎么学？");
    offerNext(log, item, all, false);
  }

  function offerNext(log, item, all, sceneShown) {
    chips(log, [
      { label: "学习这个词适合出现的场面", act: "scene" },
      { label: "说说我的情况，看像不像这个词", act: "self" }
    ], function (chip) {
      say(log, "user", chip.label);
      if (chip.act === "scene") showScene(log, item, all, sceneShown);
      else askSelf(log, item, all);
    });
  }

  function showScene(log, item, all, already) {
    if (!item.scene) {
      say(log, "agent", "这个词还没有整理好的场面。");
      return;
    }
    say(log, "agent", "看这一场：" + item.scene.prompt + " 这里用「" + item.word + "」来说，就是" + item.meaning + "。");
    say(log, "agent", already
      ? "这个词在现有词表里只有这一场亲子场面。再换一场，要等同一个词补上更多场景。你也可以说说自己的事。"
      : "要不要换一个场面，把「" + item.word + "」再认深一点？");
    if (already) {
      offerNext(log, item, all, true);
      return;
    }
    chips(log, [
      { label: "换一个场面", act: "again" },
      { label: "先说到这里", act: "stop" }
    ], function (chip) {
      say(log, "user", chip.label);
      if (chip.act === "again") showScene(log, item, all, true);
      else say(log, "agent", "好。这个词先停在这里。下次还可以再抽一张。");
    });
  }

  function askSelf(log, item, all) {
    say(log, "agent", "用一两句话说说刚发生的事。我只对照「" + item.word + "」的意思和强度，看像不像，不下判断。");
    var form = document.getElementById("composer");
    var input = document.getElementById("draft");
    form.hidden = false;
    form.onsubmit = function (event) {
      event.preventDefault();
      var text = input.value.trim();
      if (!text) return;
      input.value = "";
      say(log, "user", text);
      form.hidden = true;
      /* 这次学习已经在「开始学习」时付过，页内提问不再单独扣费 */
      askAgent(log, "我在学情绪词「" + item.word + "」（" + item.id + "）。我说的事是：" + text +
        "。请按词表判断像不像，各给一句理由，不要下诊断，最后问我一个具体问题。"
      ).then(function (answer) {
        if (answer) return;
        var like = text.indexOf(item.word) >= 0;
        say(log, "agent", like
          ? "你已经用到了「" + item.word + "」。按词表，它是" + item.tendency + "，强度 " + item.strength + "：" + item.meaning
          : "我听到的是这件事。它要算「" + item.word + "」，通常会有这一面：" + item.meaning + "。你可以对一下，哪一句更像你刚才说的。");
        say(log, "agent", "本体暂时没连上，先用词表里的意思对照。");
      });
    };
  }

  function askAgent(log, question) {
    if (!window.EmotionOnt) return Promise.resolve("");
    var row = document.createElement("div");
    row.className = "emo-row";
    var bubble = document.createElement("div");
    bubble.className = "emo-bubble is-typing";
    bubble.textContent = "Q仔在查本体…";
    row.appendChild(bubble);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return EmotionOnt.ask(question).then(function (data) {
      var text = String((data && data.content) || "").trim();
      if (!text) throw new Error("empty");
      bubble.classList.remove("is-typing");
      bubble.textContent = text;
      log.scrollTop = log.scrollHeight;
      return text;
    }).catch(function () {
      row.remove();
      return "";
    });
  }

  function bootScene(log, item, all) {
    var answer = item.scene.options.filter(function (option) { return option.correct; })[0];
    var tries = 0;
    say(log, "agent", "这次我们认一个场面。先看发生了什么，再从选项里选出最贴的词。我先不告诉你答案。");
    say(log, "agent", "这是一场" + (item.scene.suit ? "「" + item.scene.suit + "」类" : "") + item.scene.relation + "的场面。" + item.scene.prompt);
    askWord(item.scene.options);

    function askWord(options) {
      say(log, "agent", tries ? "再看这一场，哪一个词更贴？" : "你觉得这里最贴的情绪词是哪一个？");
      choiceCards(log, options.map(function (option) {
        return { label: option.text, correct: option.correct };
      }), function (chip) {
        say(log, "user", chip.label);
        tries += 1;
        if (chip.correct) {
          say(log, "agent", fitLine(item, answer));
          askReply(item);
          return;
        }
        if (tries < 2) {
          var retry = function () {
            askWord(options.filter(function (option) { return option.text !== chip.label; }));
          };
          if (!window.AIQuotaUI) {
            say(log, "agent", missLine(chip.label, item, all));
            retry();
            return;
          }
          /* 答错追问属于这次学习里的一部分，不再单独扣费 */
          askAgent(log, "场面：" + item.scene.prompt + "。这一场的答案词是「" + item.word +
            "」，用户选了「" + chip.label + "」。请指出他选的词差在哪，不要直接说出答案，请他再选一次。"
          ).then(function (line) {
            if (!line) say(log, "agent", missLine(chip.label, item, all));
            retry();
          });
          return;
        }
        say(log, "agent", missLine(chip.label, item, all));
        say(log, "agent", "这场更贴「" + answer.text + "」。" + fitLine(item, answer));
        askReply(item);
      });
    }

    function askReply(current) {
      say(log, "agent", "如果你就在旁边，第一句更想怎么说？");
      choiceCards(log, [
        { label: "我看见你现在是「" + current.word + "」。我先在这儿。", correct: true },
        { label: "先别这样，赶紧把事情处理掉。", correct: false }
      ], function (chip) {
        say(log, "user", chip.label);
        say(log, "agent", chip.correct
          ? "这句贴这场。它先点出「" + current.word + "」，人还留在这个场面里。"
          : "这句把情绪跳过去了。这场里更贴的是先叫出「" + current.word + "」，再谈要做的事。");
        say(log, "agent", "要不要再认一场？");
        chips(log, [
          { label: "再认一场", act: "next" },
          { label: "回到学习地图", href: "../proto.html?from=practice" }
        ], function () {
          say(log, "user", "再认一场");
          var next = all.filter(function (row) {
            return row.scene && row.id !== current.id;
          });
          if (!next.length) {
            say(log, "agent", "眼下没有另一场了。");
            return;
          }
          bootScene(log, next[Math.floor(Math.random() * next.length)], all);
        });
      });
    }
  }

  function fitLine(item, answer) {
    var body = (item.body || []).join("、");
    return "贴这场。「" + answer.text + "」是" + item.tendency + "，强度 " + item.strength + "：" + item.meaning +
      (body ? " 身体上常是" + body + "。" : "") + " 这场对得上的线索是：" + item.scene.hint + "。";
  }

  function missLine(picked, item, all) {
    var known = all.filter(function (row) { return row.word === picked && !row.demo; })[0];
    var why = known
      ? "「" + picked + "」更像是" + known.meaning + "。"
      : "「" + picked + "」和这场的走向不一样。";
    return "不贴这场。" + why + " 这场的线索是：" + item.scene.hint + "。";
  }

  function choiceCards(log, items, onPick) {
    var box = document.createElement("div");
    box.className = "emo-options" + (items.some(function (item) { return item.label.length > 8; }) ? " is-stack" : "");
    items.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.addEventListener("click", function () {
        box.remove();
        onPick(item);
      });
      box.appendChild(button);
    });
    log.appendChild(box);
    log.scrollTop = log.scrollHeight;
  }

  function say(log, role, text) {
    var row = document.createElement("div");
    row.className = "emo-row" + (role === "user" ? " is-user" : "");
    var bubble = document.createElement("div");
    bubble.className = "emo-bubble";
    bubble.textContent = text;
    row.appendChild(bubble);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
  }

  function chips(log, items, onPick) {
    var box = document.createElement("div");
    box.className = "emo-chips";
    items.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.textContent = item.label;
      button.addEventListener("click", function () {
        box.remove();
        if (item.href) {
          if (!window.TutorEmbed || !TutorEmbed.go(item.href)) location.href = item.href;
        } else if (onPick) onPick(item);
      });
      box.appendChild(button);
    });
    log.appendChild(box);
  }

  function escapeHtml(value) {
    return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
})();
