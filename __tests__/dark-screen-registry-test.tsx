import React from 'react';
import {render} from '@testing-library/react-native';
import {SCREEN_REGISTRY} from '../src/registry/screens';
import {NavigationProvider} from '../src/navigation/NavigationContext';
import {ThemeProvider} from '../src/theme/themed-native';

it('mounts all 100 registered screens with the dark palette active',async()=>{
  const fetchMock=jest.spyOn(globalThis,'fetch').mockImplementation(()=>new Promise(()=>{}));
  try{
    for(const entry of SCREEN_REGISTRY){
      const Screen=entry.Component;
      try{
        const view=await render(<NavigationProvider><ThemeProvider dark><Screen/></ThemeProvider></NavigationProvider>);
        await view.unmount();
      }catch(error){throw new Error(`Dark render failed at ${entry.id}: ${String(error)}`)}
    }
  }finally{fetchMock.mockRestore()}
},120000);
