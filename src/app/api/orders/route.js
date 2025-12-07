import getDb from '../../../lib/mongo';

export async function GET(req){
  try {
    // read session cookie
    const cookieHeader = req.headers.get('cookie') || '';
    let user = null;
    try {
      const match = cookieHeader.match(/(?:^|; )session=([^;]+)/); //regex to find session cookie
      if (match && match[1]){
        user = JSON.parse(decodeURIComponent(match[1]));
      }
    } catch (e){
      console.warn('failed parsing session cookie', e);
    }

    if (!user || user.account !== 'manager'){
      return Response.json({error: 'forbidden'}, {status: 403});
    }

    const db = await getDb('app');
    const orders = await db
      .collection('orders')
      .find({})
      .sort({createdAt: -1})
      .toArray();

    const orders_norma = orders.map((order) => ({
      ...order,
      _id: order._id?.toString(),
      createdAt: order.createdAt ? new Date(order.createdAt).toISOString() : null
    }));

    return Response.json({data: orders_norma}); //return orders as JSON
  } catch (err){
    console.error('orders GET error', err);
    return Response.json({error:'server error'}, {status: 500});
  }
}
