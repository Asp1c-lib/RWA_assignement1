'use client';

import * as React from 'react';
import {useRouter} from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

export default function CheckoutPage(){
  const router = useRouter();

  //state for cart items and products
  const [cartItems, setCartItems] = React.useState([]);
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [placing, setPlacing] = React.useState(false);

  async function loadData(){ //load cart and products from server
    setLoading(true); //set loading state
    try {
      const [cartRes, prodRes] = await Promise.all([fetch('/api/getCart'), fetch('/api/products')]); //fetch both cart and products
      const cartJson = await cartRes.json();
      const prodJson = await prodRes.json();

      setCartItems(cartJson?.data || []); //set cart items state, empty array if none
      setProducts(prodJson?.data || []); //set products state, empty array if none
    } catch (e){
      console.error('failed loading cart/products', e);
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => {
    loadData();
  }, []);

  function productFor(title){ //find product details for title
    return products.find((x) => (x.title) === title) || null;
  }

  function totalAmount(){ //calculate total amount in cart
    return cartItems.reduce((acc, it) => { //sum up prices
      const prod = productFor(it.title);
      const price = prod?.price || 0;
      const qty = it.number || 1;
      return acc + price * qty; //calculate total for item
    }, 0); //initial value 0
  }

  async function confirmOrder(){
    try {
      setPlacing(true);
      const res = await fetch('/api/checkout', {method: 'POST'}); //call checkout API
      const json = await res.json();
      if (res.ok && json?.data === 'order placed'){
        //go to order confirmation / view cart
        router.push('/view_cart');
        return;
      }
      alert(json?.error || 'Failed to place order'); //if error, show message
    } catch (e){
      console.error('checkout error', e);
      alert('Network error placing order');
    } finally {
      setPlacing(false); //reset placing state
    }
  }

  return (
    <main style={{padding: 16}}>
      <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2}}>
        <Typography variant="h5">Checkout</Typography>
      </Box>

      {loading ? ( //show loading state
        <Typography>Loading...</Typography>
      ):cartItems.length === 0 ? (
        <Typography>No items in your cart.</Typography>
      ):(
        <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
          {cartItems.map((it, i) => {
            const prod = productFor(it.title); //get product details for title
            return (
              <Card key={i}>
                <CardContent sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <Box>
                    <Typography sx={{fontWeight: 700}}>{it.title}</Typography>
                    {prod?.price != null && ( //show price if available
                      <Typography sx={{color: '#666'}}>€{prod.price.toFixed(2)} each</Typography>
                    )}
                    <Typography sx={{color: '#666'}}>Quantity: {it.number || 1}</Typography>
                  </Box>
                </CardContent>
              </Card>
            );
          })}

          <Paper sx={{p: 2}}>
            <Typography sx={{fontWeight: 700, mb: 1}}>Total: €{totalAmount().toFixed(2)}</Typography>
            <Button variant="contained" onClick={confirmOrder} disabled={placing}>
              {placing ? 'Placing...':'Confirm Order'}
            </Button>
          </Paper>
        </Box>
      )}
    </main>
  );
}
