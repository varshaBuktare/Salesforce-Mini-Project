import { LightningElement } from 'lwc';

import IMG2 from '@salesforce/resourceUrl/P2';
import IMG3 from '@salesforce/resourceUrl/P3';
import IMG4 from '@salesforce/resourceUrl/P4';
import IMG5 from '@salesforce/resourceUrl/P5';
import IMG6 from '@salesforce/resourceUrl/P6';
import IMG7 from '@salesforce/resourceUrl/P7';
import IMG8 from '@salesforce/resourceUrl/P8';
import IMG9 from '@salesforce/resourceUrl/P9';
import IMG1 from '@salesforce/resourceUrl/P10';
export default class CarousalImages extends LightningElement 
{
    carouselImages = [
         { id: '1', src: IMG1 },
        { id: '2', src: IMG2 },
        { id: '3', src: IMG3},
        { id: '4', src: IMG4 },
        { id: '5', src: IMG5 },
        { id: '6', src: IMG6 },
        { id: '7', src: IMG7 },
        { id: '8', src: IMG8 },
        { id: '9', src: IMG9}
       
    ];
}