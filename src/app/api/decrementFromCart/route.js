import getDb from '../../../lib/mongo';

export async function GET(req){
  try {
    const {searchParams} = new URL(req.url);
    const title = searchParams.get('title');

    if (!title){
      return Response.json({error: 'missing title'}, {status: 400}); //400 bad request if title missing
    }
    //read session cookie for email
    const cookieHeader = req.headers.get('cookie') || '';
    let email;
    try {
      const match = cookieHeader.match(/(?:^|; )session=([^;]+)/); //regex to find session cookie
      if (match && match[1]){
        const parsed = JSON.parse(decodeURIComponent(match[1])); //parse session cookie JSON
        if (parsed?.email) email = parsed.email;
      }
    } catch (e){
      console.warn('failed parsing session cookie', e);
    }

    const db = await getDb('app');
    const collection = db.collection('shopping_cart');

    //find existing item
    const existingItem = await collection.findOne({title, email});
    if (!existingItem){
      return Response.json({data: 'not found'}, {status: 404}); //404 not found if item not in cart
    }

    if ((existingItem.number || 1) > 1){
      await collection.updateOne({_id: existingItem._id}, {$inc: {number: -1}}); //decrement number by 1
      return Response.json({data: 'decremented'}); //return success
    }

    //if number <= 1, remove the document
    const del = await collection.deleteOne({_id: existingItem._id});
    return Response.json({data: 'removed', deletedCount: del.deletedCount}); //return number of deleted items
  } catch (err){
    console.error('decrementFromCart error', err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
}
