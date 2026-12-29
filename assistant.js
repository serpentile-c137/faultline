let engine;
export function chat(container, context) {
  container.innerHTML =
    '<section><h3>Ask Commander</h3><small id="mode">Local planner · enable a model for free-form chat</small><div id="transcript" aria-live="polite"></div><form id="question"><input required maxlength="400" placeholder="Why are requests failing?" aria-label="Ask Commander"><button>Ask</button></form><button id="model" class="tile">Load local AI · WebGPU download (~500 MB)</button></section>';
  const find = (s) => container.querySelector(s);
  const mode = find("#mode"),
    button = find("#model"),
    form = find("form"),
    box = find("#transcript");
  let native,
    history = [];
  function line(role, text) {
    const p = document.createElement("p");
    p.textContent = role + " · " + text;
    box.append(p);
    box.scrollTop = box.scrollHeight;
  }
  if (engine) {
    mode.textContent = "Qwen 2.5 · on device";
    button.hidden = true;
    button.remove();
  } else if (window.LanguageModel)
    LanguageModel.availability()
      .then((status) => {
        if (status === "available")
          button.textContent = "Enable built-in language model";
      })
      .catch(() => {});
  button.onclick = async () => {
    button.disabled = true;
    try {
      if (button.textContent.includes("built-in")) {
        native = await LanguageModel.create();
        mode.textContent = "Browser model · on device";
      } else {
        if (!navigator.gpu) throw Error();
        const { CreateMLCEngine } = await import("@mlc-ai/web-llm");
        engine = await CreateMLCEngine("Qwen2.5-0.5B-Instruct-q4f32_1-MLC", {
          initProgressCallback: (p) => (mode.textContent = p.text),
        });
        mode.textContent = "Qwen 2.5 · on device";
      }
      button.remove();
    } catch {
      mode.textContent =
        "Model unavailable. Check WebGPU and connectivity. Planner available.";
      button.disabled = false;
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    const q = find("input").value.trim();
    if (!q || form.querySelector("button").disabled) return;
    form.reset();
    line("You", q);
    form.querySelector("button").disabled = true;
    const { facts, repair, cost, lesson } = context();
    const system =
      "Coach a student in this simulated incident. Use only these data. Give a short answer. " +
      [facts, repair, cost, lesson].join(" ");
    history.push({ role: "user", content: q });
    let answer;
    try {
      if (native) answer = await native.prompt(system + "\n" + q);
      else if (engine)
        answer = (
          await engine.chat.completions.create({
            messages: [
              { role: "system", content: system },
              ...history.slice(-5),
            ],
            max_tokens: 160,
            temperature: 0.2,
          })
        ).choices[0].message.content;
      else
        answer = /cost|price|budget/i.test(q)
          ? cost
          : /learn|feedback|better/i.test(q)
            ? lesson
            : /fix|recover|scale|next/i.test(q)
              ? repair
              : facts + " " + repair;
    } catch {
      answer = "Model unavailable. Planner: " + repair;
    }
    history.push({ role: "assistant", content: answer });
    line(native || engine ? "Commander" : "Planner", answer);
    form.querySelector("button").disabled = false;
  };
}
