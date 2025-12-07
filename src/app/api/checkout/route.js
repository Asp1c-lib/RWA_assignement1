import getDb from '../../../lib/mongo';

export async function POST(req) {
  try {
    //read session cookie for email and user info
    const cookieHeader = req.headers.get('cookie') || ''; //if no cookie, empty string
    let user = null;
    try {
      const match = cookieHeader.match(/(?:^|; )session=([^;]+)/); //regex to find 'session' cookie
      if (match && match[1]){
        user = JSON.parse(decodeURIComponent(match[1])); //parse JSON from cookie
      }
    } catch (e) {
      console.warn('failed parsing session cookie', e);
    }

    if (!user || !user.email) {
      return Response.json({error: 'not authenticated'}, {status: 401}); // not logged in, error 401 unauthorized
    }

    const db = await getDb('app');
    const cartColl = db.collection('shopping_cart');
    const productsColl = db.collection('products');

    const cartItems = await cartColl.find({email: user.email}).toArray(); //fetch cart items for this user
    if (!cartItems || cartItems.length === 0) {
      return Response.json({error: 'cart empty'}, {status: 400}); // nothing to checkout, error 400 bad request
    }

    const titles = cartItems.map((c) => c.title); //extract product names from cart items
    const products = await productsColl.find({title: {$in: titles}}).toArray(); //fetch product details from products collection

    const items = cartItems.map((c) => {
      const prod = products.find((p) => (p.title) === c.title); //match cart item to product details
      return {
        title: c.title,
        number: c.number || 1,
        price: typeof prod?.price === 'number' ? prod.price : 0 //use product price or 0 if not found
      };
    });

    const total = items.reduce((s, it) => s + (it.price || 0) * (it.number || 1), 0); //calculate total price

    const order = {
      email: user.email,
      firstname: user.firstname || '',
      lastname: user.lastname || '',
      items,
      total,
      status: 'placed',
      createdAt: new Date()
  }; //build order object

    const insertRes = await db.collection('orders').insertOne(order); //insert order into orders collection

    //clear the user's cart
    await cartColl.deleteMany({email: user.email});

    //TODO: send order confirmation email
    

    //
    return Response.json({data: 'order placed', orderId: insertRes.insertedId?.toString()}); //return order confirmation
  } catch (err) {
    console.error('checkout error', err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
}
