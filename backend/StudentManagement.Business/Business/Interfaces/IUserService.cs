using System;
using System.Collections.Generic;
using System.Text;

using StudentManagement.Business.Business.DTOs;

namespace StudentManagement.Business.Business.Interfaces
{
    public interface IUserService
    {
        Task<List<UserDto>> GetAllUsersAsync();
        Task<UserDto> CreateUserAsync(CreateUserDto dto);
        Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto);
        Task<bool> DeleteUserAsync(int id);
    }
}
