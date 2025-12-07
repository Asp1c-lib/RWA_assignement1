import getDb from '../../../lib/mongo';

export async function GET(req){
  try {
    //read session cookie for email
    const cookieHeader = req.headers.get('cookie') || '';
    let email;
    try {
      const match = cookieHeader.match(/(?:^|; )session=([^;]+)/); //regex to find session cookie
      if (match && match[1]){
        const parsed = JSON.parse(decodeURIComponent(match[1])); //parse session cookie JSON
        if (parsed?.email){
          email = parsed.email; //set email if found
        }
      }
    } catch (e){
      console.warn('failed parsing session cookie', e);
    }

    const db = await getDb('app');
    const collection = db.collection('shopping_cart');

    //get cart items for this user
    const cartItems = await collection.find({email}).toArray();

    return Response.json({data: cartItems}); //return cart items as JSON
  } catch (err){
    console.error('getCart error:', err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
}
