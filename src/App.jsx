import MLMTreeWrapper from './components/MLMTreeWrapper/MLMTreeWrapper.js';
import { Provider } from 'react-redux';
import { store } from './store/index.js';

export function App() {
  return (
    <Provider store={store}>
      <MLMTreeWrapper />
    </Provider>
  );
}
