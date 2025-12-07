'use client';

import * as React from 'react';
import {useRouter} from 'next/navigation';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';

export default function ViewCartPage(){
  const router = useRouter();
  const [cartItems, setCartItems] = React.useState([]);
  const [products, setProducts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  async function loadData(){
    setLoading(true);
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

  React.useEffect(() => { //load data using previous function
    loadData();
  }, []);

  function productFor(title){ //find product details for a given title
    return products.find((x) => (x.title) === title) || null; //find product by title
  }

  function totalAmount(){ //calculate total amount in cart
    return cartItems.reduce((acc, it) => { //sum up prices
      const prod = productFor(it.title);
      const price = prod?.price || 0; //default to 0 if no price
      const qty = it.number || 1; //default quantity to 1
      return acc + price * qty; //calculate total for this item
    }, 0); //initial value 0
  }

  async function removeItem(title){
    try {
      const res = await fetch(`/api/removeFromCart?title=${encodeURIComponent(title)}`); //call remove API
      if (!res.ok) throw new Error('remove failed');
      await loadData(); //reload data after removal
    } catch (e){
      console.error('remove error', e);
    }
  }

  async function decrementItem(title){
    try {
      const res = await fetch(`/api/decrementFromCart?title=${encodeURIComponent(title)}`); //call decrement API
      if (!res.ok) throw new Error('decrement failed');
      await loadData(); //reload data after decrement
    } catch (e){
      console.error('decrement error', e);
    }
  }

  async function incrementItem(title){
    try {
      const res = await fetch(`/api/putInCart?title=${encodeURIComponent(title)}`); //call increment API
      if (!res.ok) throw new Error('increment failed');
      await loadData(); //reload data after increment
    } catch (e){
      console.error('increment error', e);
    }
  }

  return (
    <main style={{padding: 16}}>
      <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2}}>
        <Typography variant="h5">Your Cart</Typography>
        <Box>
          <Button variant="outlined" sx={{mr: 1}} onClick={() => router.push('/')}>Continue Shopping</Button>
          <Button variant="contained" onClick={() => router.push('/checkout')}>Checkout</Button>
        </Box>
      </Box>

      {loading ? (
        <Typography>Loading...</Typography>
      ):cartItems.length === 0 ? (
        <Typography>No items in your cart.</Typography>
      ):(
        <Box sx={{display: 'flex', flexDirection: 'column', gap: 2}}>
          {cartItems.map((it, i) => { //for every item in cart
            const prod = productFor(it.title); //get product details for this item
            return (
              <Card key={i}>
                <CardContent sx={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
                  <Box>
                    <Typography sx={{fontWeight: 700}}>{it.title}</Typography>
                    {prod?.price != null && (
                      <Typography sx={{color: '#666'}}>€{prod.price.toFixed(2)} each</Typography>
                    )}
                    <Typography sx={{color: '#666'}}>Quantity: {it.number || 1}</Typography>
                  </Box>
                          <Box sx={{display: 'flex', gap: 1}}>
                            <Button color="primary" variant="outlined" onClick={() => incrementItem(it.title)}>+</Button>
                            <Button color="warning" variant="outlined" onClick={() => decrementItem(it.title)}>-</Button>
                            <Button color="error" variant="outlined" onClick={() => removeItem(it.title)}>Remove All</Button>
                          </Box>
                </CardContent>
              </Card>
            );
          })}

          <Paper sx={{p: 2}}>
            <Typography sx={{fontWeight: 700}}>Total: €{totalAmount().toFixed(2)}</Typography>
          </Paper>
        </Box>
      )}
    </main>
  );
}
