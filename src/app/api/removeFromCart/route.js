import getDb from '../../../lib/mongo';

export async function GET(req){
  try {
    const {searchParams} = new URL(req.url);
    const title = searchParams.get('title');

    if (!title){
      return Response.json({error: 'missing title'}, {status: 400});
    }
    //read session cookie for email
    const cookieHeader = req.headers.get('cookie') || ''; //read cookies, '' if empty
    let email; //undefined by default
    try {
      const match = cookieHeader.match(/(?:^|; )session=([^;]+)/); //read session cookie using regex
      if (match && match[1]){
        const parsed = JSON.parse(decodeURIComponent(match[1]));
        if (parsed?.email){
          email = parsed.email; //set email if email found
        }
      }
    } catch (e){
      console.warn('failed parsing session cookie', e);
    }

    const db = await getDb('app');
    const collection = db.collection('shopping_cart');

    //delete all items matching title for this user
    const del = await collection.deleteMany({title, email}); //delete items by title and email
    return Response.json({data: 'deleted', deletedCount: del.deletedCount}); //return number of deleted items
  } catch (err){
    console.error('removeFromCart error', err); //log error to console
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
  }
