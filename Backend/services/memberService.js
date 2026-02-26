const { User } = require('../models');

class MemberService {
  async addMember(memberData, companyAdmin) {
    const { email, password } = memberData;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    const member = await User.create({
      email,
      password,
      role: 'company_member',
      company: companyAdmin.company,
      company_type: companyAdmin.company_type,
      company_admin_id: companyAdmin.id,
    });

    return {
      id: member.id,
      email: member.email,
      role: member.role,
      company: member.company,
      company_type: member.company_type,
      is_active: member.is_active,
      createdAt: member.createdAt,
    };
  }

  async getMembers(companyAdminId) {
    const members = await User.findAll({
      where: {
        company_admin_id: companyAdminId,
        role: 'company_member',
      },
      attributes: { exclude: ['password'] },
      order: [['createdAt', 'DESC']],
    });

    return members;
  }

  async getMemberById(memberId, companyAdminId) {
    const member = await User.findOne({
      where: {
        id: memberId,
        company_admin_id: companyAdminId,
        role: 'company_member',
      },
      attributes: { exclude: ['password'] },
    });

    if (!member) {
      throw new Error('Member not found or access denied');
    }

    return member;
  }

  async updateMember(memberId, updateData, companyAdminId) {
    const member = await User.findOne({
      where: {
        id: memberId,
        company_admin_id: companyAdminId,
        role: 'company_member',
      },
    });

    if (!member) {
      throw new Error('Member not found or access denied');
    }

    const allowedFields = {};
    if (updateData.email) allowedFields.email = updateData.email;
    if (updateData.is_active !== undefined)
      allowedFields.is_active = updateData.is_active;
    if (updateData.password) allowedFields.password = updateData.password;

    await member.update(allowedFields);

    return {
      id: member.id,
      email: member.email,
      role: member.role,
      is_active: member.is_active,
      updatedAt: member.updatedAt,
    };
  }

  async deleteMember(memberId, companyAdminId) {
    const member = await User.findOne({
      where: {
        id: memberId,
        company_admin_id: companyAdminId,
        role: 'company_member',
      },
    });

    if (!member) {
      throw new Error('Member not found or access denied');
    }

    await member.destroy();
    return true;
  }
}

module.exports = new MemberService();
