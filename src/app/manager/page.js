'use client';

import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Button from '@mui/material/Button';
import { useRouter } from 'next/navigation';
import styles from '../page.module.css';
import Paper from '@mui/material/Paper';

export default function ManagersPage(){
  const router = useRouter();
  const [orders, setOrders] = React.useState([]); //state for orders
  const [loading, setLoading] = React.useState(true); //loading state

  React.useEffect(() => {
    let exists = true;
    (async function load(){ //async function to load orders
      setLoading(true);
      try {
        const res = await fetch('/api/orders');
        if (!res.ok){
          const json = await res.json().catch(() => ({})); //try parse JSON, give empty JSON object on fail
          console.error('orders fetch failed', res.status, json);
          return;
        }
        const body = await res.json();
        if (exists){
          setOrders(body?.data || []); //set orders if exists
        }
      } catch(e){
        console.error('failed loading orders', e);
      }finally{
        if (exists){
          setLoading(false); //set loading false if still exists
        }
      }
    })(); //call previously defined async function

    return () => {
      exists = false;
    };
  }, []); //empty dependency array to run once start existing

  return (
    <main style={{padding: '16px'}}>

      <header className={styles.header}>
        <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
          <Paper sx={{px: 1, py: 0.5, backgroundColor: '#FFC72C'}}>
            <Typography variant="h6" sx={{fontWeight: 700, color: '#8d0000'}}>
              LOGO
            </Typography>
          </Paper>
        </Box>
        <div className={styles.headerRight}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => router.push('/login')}
            sx={{backgroundColor: '#DA291C', color: '#fff'}}
          >
            👤
          </Button>

        </div>
      </header>

      <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2}}>
        <Typography variant="h5">Manager Dashboard</Typography>
      </Box>

      {loading ? (
        <Typography>Loading...</Typography>
      ):orders.length === 0 ? (
        <Typography>No orders yet.</Typography>
      ):(
        <List>
          {orders.map((order) => (
            <ListItem key={order._id} disableGutters sx={{mb: 2}}>
              <Card sx={{width: '100%'}}>
                <CardContent>
                  <Box sx={{display: 'flex', justifyContent: 'space-between', mb: 1}}>
                    <Typography sx={{fontWeight: 700}}>Order #{order._id}</Typography>
                    <Typography sx={{color: '#666'}}>{order.createdAt ? new Date(order.createdAt).toLocaleString() : ''}</Typography>
                  </Box>
                  <Typography sx={{mb: 1}}>Placed by: {order.email || order.username || 'unknown'}</Typography>

                  <Box>
                    {Array.isArray(order.items) && order.items.length > 0 ? (
                      order.items.map((item, i) => (
                        <Box key={i} sx={{display: 'flex', justifyContent: 'space-between'}}>
                          <Typography>{item.title}</Typography>
                          <Typography>x{item.number || 1} - €{(item.price || 0).toFixed(2)}</Typography>
                        </Box>
                      ))
                    ):(
                      <Typography sx={{color: '#666'}}>No items</Typography>
                    )}
                  </Box>
                </CardContent>
              </Card>
            </ListItem>
          ))}
        </List>
      )}
    </main>
  );
}
