import getDb from '../../../lib/mongo';

export async function GET(req){
  try {
    console.log('in the putInCart api page');

    //get product title from query params
    const {searchParams} = new URL(req.url);
    const title = searchParams.get('title');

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
    console.log('product name:', title, 'email:', email);

    if (!title){
      return Response.json({error: 'missing title parameter'}, {status: 400}); //400 bad request if title missing
    }

    const db = await getDb('app');
    const collection = db.collection('shopping_cart');

    //check if item already in cart for this user
    const existingItem = await collection.findOne({title, email});

    if (existingItem){
      //if exists, increment the number
      await collection.updateOne({_id: existingItem._id}, {$inc: {number: 1}});
      console.log('incremented item quantity for', title);
      return Response.json({data: 'incremented', action: 'increment'});
    } else {
      //insert new item with number(quantity) 1
      const cartItem = {title, email, number: 1};
      const insertResult = await collection.insertOne(cartItem);
      console.log('inserted cart item id:', insertResult.insertedId);
      return Response.json({data: 'inserted', insertedId: insertResult.insertedId?.toString(), action: 'insert'}); //return insertedId as string
    }
  } catch (err){
    console.error('putInCart error:', err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
}
