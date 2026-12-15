using System.ComponentModel.DataAnnotations;

namespace StudentManagement.Business.Business.DTOs
{
    public class UpdateUserDto
    {
        [Required]
        public string FullName { get; set; } = string.Empty;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Role { get; set; } = "Student";

        public bool IsActive { get; set; } = true;
    }
}
