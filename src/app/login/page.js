'use client';

import * as React from 'react';

import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';

import {useRouter} from 'next/navigation';

export default function LoginPage(){
  const router = useRouter();

  const handleSubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    //get form values
    const email = data.get('email')?.trim(); //get email, remove extra spaces
    const password = data.get('password');

    if (!email || !password){
      alert('Please enter email and password');
      return;
    }

    try {
      const res = await fetch('/api/login', {
        method: 'POST', //use POST for login
        headers: {'Content-Type': 'application/json'}, //JSON body
        body: JSON.stringify({email, password}) //send email and password
      });

      let json = await res.json(); //parse JSON response

      if (res.ok && json?.data === 'valid'){
        //login successful
        const account = json.user?.account;
        if (account === 'customer'){
          router.push('/'); //go to home page
          return;
        } else if (account === 'manager'){
          router.push('/manager'); //go to manager page if manager
          return;
        }
        alert('Login successful');
        return;
      }

      const msg = json?.error || json?.data || `Login failed (status ${res.status})`;
      alert(msg);
    } catch (e){
      console.error(e);
      alert('Network error during login');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{height: '100vh'}}>
        <Box component="form" onSubmit={handleSubmit} noValidate sx={{mt: 1}}>

          <TextField
            margin="normal"
            required
            fullWidth
            id="email"
            label="Email Address"
            name="email"
            autoComplete="email"
            autoFocus
          />

          <TextField
            margin="normal"
            required
            fullWidth
            name="password"
            label="Password"
            type="password"
            id="password"
            autoComplete="current-password"
          />

          <FormControlLabel
            control={<Checkbox value="remember" color="primary" />}
            label="Remember me"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{mt: 3, mb: 2}}
          >
            Sign In
          </Button>

        </Box>
      </Box>
    </Container>
  );
}
