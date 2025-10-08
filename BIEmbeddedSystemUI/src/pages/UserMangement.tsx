
import React, { useEffect, useState } from "react"
import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Switch,
    Button,
    Typography,
} from "@mui/material";

import { getNavigationUserAccess, saveNavigationUserAccess, getUserInformation } from "@/services/AdminService";
import SearchableSelect from "@/components/SearchableSelect";
import type { IUserAccess } from "@/type/admin";


const UserManagement = () => {
    const [users, setUsers] = useState<IUserAccess[]>([]);
    const [usersInfo, setUserInfo] = useState<any>([]);
    const [getUsersInfo, setUsersInformation] = useState<any>([]);
    const [formData, setFormData] = useState<IUserAccess>({
        id: 0,
        userId: "",
        userEmail: "",
        nagivationId: 0,
        showDatasetPane: false,
        showEdit: false,
        showBookmark: false,
    });

    const [editIndex, setEditIndex] = useState<number | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            await getNavigationUser();
            await getUserInfo();
        };
        fetchData();
    }, [setUsers, setUserInfo]);


    const getNavigationUser = async () => {
        const res = await getNavigationUserAccess();
        console.log(res);
        setUsers(res);
        // Add your refresh logic here
    }
    const getUserInfo = async () => {
        const res = await getUserInformation();
        setUsersInformation(res);
        const obj = res.map((item: any) => ({
            id: item.email,
            name: item.userName + "-" + item.email, // or item.userEmail if you prefer
        }));
        setUserInfo(obj);
        // Add your refresh logic here
    }
    // Handle input change   
    const handleChange = async (event: any) => {
        debugger
        // const { name, value } = event.target;
        const selectedId = event;//event.target.value;
        const user = getUsersInfo.find((item: any) => item.email === selectedId);
        const UserName = user ? user.userName : null;
        setFormData((prev) => ({
            ...prev,
            userId: UserName,
            userEmail: selectedId,

        }));
        console.log(formData)
        // setFormData({ ...formData, [name]: name === "nagivationId" ? Number(value) : value });

    };
    // Handle switch change
    const handleSwitch = (name: keyof IUserAccess) => {
        setFormData({ ...formData, [name]: !formData[name] });
    };

    // Save or update user
    const handleSave = async () => {
        debugger
        if (formData.userEmail) {
            if (editIndex !== null) {
                const updatedUsers = [...users];
                updatedUsers[editIndex] = formData;
                setUsers(updatedUsers);
                setEditIndex(null);
            } else {
                setUsers([...users, { ...formData, id: users.length + 1 }]);
            }
            const res = await saveNavigationUserAccess(formData)
            console.log(res);
            // Reset form
            setFormData({
                id: 0,
                userId: "",
                userEmail: "",
                nagivationId: 0,
                showDatasetPane: false,
                showEdit: false,
                showBookmark: false,
            });
        }
    };

    // Edit user
    const handleEdit = (index: number) => {
        setFormData(users[index]);
        setEditIndex(index);
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <Typography variant="h5" className="font-bold mb-4 text-center">
                User Access Management
            </Typography>

            {/* Add/Edit Form */}
            <Paper className="p-4 mb-6 shadow-lg rounded-xl">
                <div className="grid grid-cols-3 gap-4">
                    {/* <TextField
                        label="User ID"
                        name="userId"
                        value={formData.userId}
                        onChange={handleChange}
                        fullWidth
                    /> */}
                    <SearchableSelect
                        label="Users List"
                        options={usersInfo}
                        value={formData.userEmail}
                        onChange={handleChange}
                    />

                    {/* <TextField
                        label="Email"
                        name="userEmail"
                        value={formData.userEmail}
                        onChange={handleChange}
                        fullWidth
                    /> */}
                    {/* <TextField
                        label="Navigation ID"
                        name="nagivationId"
                        type="number"
                        value={formData.nagivationId}
                        onChange={handleChange}
                        fullWidth
                    /> */}

                    <div className="flex items-center space-x-4">
                        <span>Dataset Pane</span>
                        <Switch
                            checked={formData.showDatasetPane}
                            onChange={() => handleSwitch("showDatasetPane")}
                        />

                        <span>Edit</span>
                        <Switch
                            checked={formData.showEdit}
                            onChange={() => handleSwitch("showEdit")}
                        />

                        <span>Bookmark</span>
                        <Switch
                            checked={formData.showBookmark}
                            onChange={() => handleSwitch("showBookmark")}
                        />

                    </div>
                    <div className="flex items-center space-x-4">
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleSave}
                            className="mt-4 float-right"
                        >
                            {editIndex !== null ? "Update User" : "Add User"}
                        </Button>
                    </div>
                </div>


            </Paper>

            {/* Users Table */}
            <TableContainer component={Paper} className="shadow-lg rounded-xl">
                <Table>
                    <TableHead className="bg-gray-200">
                        <TableRow>
                            <TableCell>No</TableCell>
                            <TableCell>User ID</TableCell>
                            <TableCell>Email</TableCell>
                            {/* <TableCell>Navigation ID</TableCell> */}
                            <TableCell>Dataset Pane</TableCell>
                            <TableCell>Edit</TableCell>
                            <TableCell>Bookmark</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {users.map((user, index) => (
                            <TableRow key={user.id} className="hover:bg-gray-50">
                                <TableCell>{index + 1}</TableCell>
                                <TableCell>{user.userId}</TableCell>
                                <TableCell>{user.userEmail}</TableCell>
                                {/* <TableCell>{user.nagivationId}</TableCell> */}
                                <TableCell>
                                    <Switch checked={user.showDatasetPane} disabled />
                                </TableCell>
                                <TableCell>
                                    <Switch checked={user.showEdit} disabled />
                                </TableCell>
                                <TableCell>
                                    <Switch checked={user.showBookmark} disabled />
                                </TableCell>
                                <TableCell>
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => handleEdit(index)}
                                    >
                                        Edit
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </div>
    );
};

export default UserManagement;
