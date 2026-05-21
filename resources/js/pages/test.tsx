import { Input } from '@/components/ui/input';
import { useState } from 'react';

export default function Test() {
    const [firstName, setfirstName] = useState('ahmed');
    const [secondName, setsecondName] = useState('mohamed');
    const fullName = firstName + ' ' + secondName;

    return (
        <div>
            <Input onChange={(e) => setfirstName(e.target.value)} />

            <div>{firstName}</div>
            <div>{secondName}</div>
            <div>{fullName}</div>
        </div>
    );
}
