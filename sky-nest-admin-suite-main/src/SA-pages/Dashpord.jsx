import Top from '../SA-pages/TopBar' 
import Sid from '../SA-pages/SidBar' 
import User from '../SA-pages/Dashpord_page/User'
import '../Style-SA/dashpordStyle.css';
import { Outlet } from 'react-router-dom';
export default function Dashpord(){
    return(
        <div>
            <Top></Top>
            <div className='contener-dish'>
            <Sid></Sid>
            <Outlet/>
            </div>
        
        </div>
    );
}