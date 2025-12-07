import getDb from '../../../lib/mongo';

export async function GET(){
  try {
    const db = await getDb('app');
    const products = await db
      .collection('products')
      .find({})
      .project({title: 1, description: 1, image: 1, price: 1})
      .toArray(); //fetch all products with selected fields only

    //normalize _id to string
    const normalized = products.map((p) => ({...p, _id: p._id?.toString()})); //convert ObjectId to string
    return Response.json({data: normalized});
  } catch (err){
    console.error('products GET error', err);
    return Response.json({error: 'server error'}, {status: 500}); //500 server error on exception
  }
}
