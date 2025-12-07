import bcrypt from 'bcrypt';
import getDb from '../../../lib/mongo';

export async function POST(req){
  console.log('in the login POST api');

  let body;
  try {
    body = await req.json();
 } catch (e){
    return Response.json({error: 'invalid JSON'}, {status: 400}); //bad request
 }

  const {email, password} = body || {}; //get email and password from request body

  if (!email || !password){ //check for missing fields
    return Response.json({error: 'missing email or password'}, {status: 400}); //bad request
 }

  try {
    const db = await getDb('app');
    const users = db.collection('users');
    const user = await users.findOne({email}); //find user by email

    if (!user){
      return Response.json({data: 'invalid user data'}, {status: 401}); //401 unauthorized if user not found
   }

    const ok = await bcrypt.compare(password, user.password); //compare provided password with hashed password, using bcrypt
    if (!ok){
      return Response.json({data: 'invalid password'}, {status: 401}); //401 unauthorized if password invalid
   }

    const safeUser = {email: user.email, firstname: user.firstname, lastname: user.lastname, account: user.account}; //create safe user object without password for session

    //set session cookie with safe user info
    //TODO: maybe encrypt cookie if time
    const cookieValue = encodeURIComponent(JSON.stringify(safeUser)); //encode user info as cookie value
    const maxAge = 60 * 60 * 24 * 7; //7 days before expiration
    let cookie = `session=${cookieValue}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`; //build cookie string

    return new Response(JSON.stringify({data: 'valid', user: safeUser}), {
      status: 200, //OK
      headers: {'Content-Type': 'application/json', 'Set-Cookie': cookie} //set session cookie in response header
   });
 } catch (err){
    console.error(err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
 }
}

