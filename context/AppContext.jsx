import React from "react";

const Context = React.createContext();

const Provider = ({ children }) => {
  const [familyCode, setFamilyCode] = React.useState("");
  const [familyId, setFamilyId] = React.useState("");     
  const [memberId, setMemberId] = React.useState("");     

  const [userName, setUserName] = React.useState("");
  const [userRole, setUserRole] = React.useState("");
  const [userEmail, setUserEmail] = React.useState("");
  const [userAka, setUserAka] = React.useState("");
  const [todayCount, setTodayCount] = React.useState("");


  return (
    <Context.Provider
      value={{
        familyCode,
        setFamilyCode,

        todayCount,
        setTodayCount,

        familyId,         
        setFamilyId,

        memberId,          
        setMemberId,

        userName,
        setUserName,

        userRole,
        setUserRole,

        userEmail,
        setUserEmail,

        userAka,
        setUserAka,
      }}
    >
      {children}
    </Context.Provider>
  );
};


export { Context, Provider };
