const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync(__dirname + '/角色战斗能力图谱.html', 'utf8');
const nodes = new Map();
class Element {
  constructor() { this.children = []; this.value = ''; this.dataset = {}; this.classes = new Set(); this.classList = { toggle: (c, v) => v ? this.classes.add(c) : this.classes.delete(c), add: c => this.classes.add(c), remove: c => this.classes.delete(c) }; this.scrollHeight = 900; this.scrollTop = 0; }
  add(e) { this.children.push(e); if (!this.value) this.value = e.value; }
  append(...items) { this.children.push(...items); }
  replaceChildren() { this.children = []; this.value = ''; }
  setAttribute() {}
  getBoundingClientRect() { return {left:0, top:0, width:900, height:60}; }
  set id(value) { this._id = value; nodes.set(value, this); }
  get id() { return this._id; }
}
const document = {
  getElementById: id => { if (!nodes.has(id)) { if (!html.includes('id="' + id + '"')) throw Error('Missing element ' + id); nodes.set(id, new Element()); } return nodes.get(id); },
  createElement: () => new Element(), createElementNS: () => new Element(),
  querySelectorAll: selector => [...nodes.values()].flatMap(e => e.children).filter(e => selector === '.node' ? e.className === 'node' : e.className === 'module-button'),
  addEventListener() {}
};
const context = {document, window:{addEventListener(){}}, localStorage:{getItem(){return null;},setItem(){}}, Option: function(text,value){this.text=text;this.value=value;}};
for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) vm.runInNewContext(match[1], context);
const role = nodes.get('role'); const skill = nodes.get('skill');
let count = 0;
for (const option of role.children) {
  role.value = option.value; role.onchange();
  for (const item of [...skill.children]) {
    skill.value = item.value; skill.onchange();
    for (const button of nodes.get('module-list').children) button.onclick();
    if (!nodes.get('detail-title').textContent) throw Error('Missing module detail');
    count++;
  }
}
nodes.get('expand').onclick(); nodes.get('close').onclick();
console.log(`Checked ${role.children.length} characters and ${count} skill views, module selection, expand and close.`);
