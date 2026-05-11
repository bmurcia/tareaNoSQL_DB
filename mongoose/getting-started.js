const mongoose = require('mongoose');

main().catch((err) => console.error(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/test');

  const kittySchema = new mongoose.Schema({
    name: String
  });

  kittySchema.methods.speak = function speak() {
    const greeting = this.name
      ? `Meow name is ${this.name}`
      : 'I do not have a name';
    console.log(greeting);
  };

  const Kitten = mongoose.model('Kitten', kittySchema);

  const silence = new Kitten({ name: 'Silence' });
  console.log(silence.name);


  const fluffy = new Kitten({ name: 'Fluffy' });
  fluffy.speak();

  await fluffy.save();

  const all = await Kitten.find();
  console.log(all);

  await mongoose.disconnect();
}
