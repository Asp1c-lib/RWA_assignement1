import bcrypt from 'bcrypt';
import getDb from '../../../lib/mongo';

const saltRounds = 10;

export async function POST(req){
  console.log('in the newregister POST api');

  let body;
  try {
    body = await req.json();
  } catch (e){
    return Response.json({ error: 'invalid JSON'}, { status: 400}); //bad request
  }

  const { firstname, lastname, email, password} = body || {};

  if (!firstname || !lastname || !email || !password){
    return Response.json({ error: 'missing fields'}, { status: 400}); //bad request
  }

  try {
    const db = await getDb('app');
    const users = db.collection('users');

    const existing = await users.findOne({ email});
    if (existing){
      return Response.json({ error: 'user already exists'}, { status: 409}); //409 conflict
    }

    const hashed = await bcrypt.hash(password, saltRounds); //hash password with bcrypt

    const user = {
      email,
      firstname,
      lastname,
      password: hashed,
      account: 'customer',
      createdAt: new Date()
    }; //create user object

    const result = await users.insertOne(user); //insert new user into database
    console.log('inserted user id', result.insertedId);

    //return the created user's id (no password)
    return Response.json({ data: 'valid', id: String(result.insertedId), user: { email, firstname, lastname, account: user.account}});
  } catch (err){
    console.error(err);
    return Response.json({ error: 'server error'}, { status: 500}); //500 server error on exception
  }
}