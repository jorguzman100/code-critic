// Valid JavaScript that should fail the 100-line minimum
function add(left, right) {
  return left + right;
}

function subtract(left, right) {
  return left - right;
}

const first = add(2, 3);
const second = subtract(10, 4);

console.log(first);
console.log(second);

export {
  add,
  subtract,
};

